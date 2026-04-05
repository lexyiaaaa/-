import { useEffect, useState, useCallback, useRef } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { BandState, UserProfile, SyncEvent, Message, Task, Submission, TeamData } from '../types';
import { safeSetItem, safeGetItem } from '../utils/storage';

export const INITIAL_STATE: BandState = {
  members: [],
  team: undefined,
  backpack: {
    paintBottles: {
      red: 0,
      orange: 0,
      yellow: 0,
      green: 0,
      blue: 0,
      indigo: 0,
      violet: 0,
    },
  },
  tasks: [],
  teamTaskPool: [],
  submissions: [],
  messages: [],
  bandStats: {
    level: 1,
    performances: 0,
    fans: 0,
  },
};

export function useSync(userProfile: UserProfile | null, customId?: string, initialTeam?: BandState['team'], onEvent?: (event: SyncEvent) => void, initialState?: BandState) {
  const [state, setState] = useState<BandState>(initialState || {
    ...INITIAL_STATE,
    team: initialTeam,
    teamTaskPool: []
  });
  const onEventRef = useRef(onEvent);
  useEffect(() => { onEventRef.current = onEvent; }, [onEvent]);
  const [peer, setPeer] = useState<Peer | null>(null);
  const [connections, setConnections] = useState<DataConnection[]>([]);
  const [roomId, setRoomId] = useState<string | null>(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
    
    // Save to allTeamsList for admin view
    if (state.team) {
      try {
        const saved = safeGetItem('allTeamsList');
        let allTeams = [];
        try {
          const parsed = JSON.parse(saved || '[]');
          allTeams = Array.isArray(parsed) ? parsed : [];
        } catch {
          allTeams = [];
        }

        const teamId = state.team.inviteCode;
        const teamData = {
          id: teamId,
          name: state.team.name,
          team: state.team,
          members: state.members,
          submissions: state.submissions,
          lastUpdated: Date.now()
        };

        const index = allTeams.findIndex((t: any) => t.id === teamId);
        if (index >= 0) {
          allTeams[index] = teamData;
        } else {
          allTeams.push(teamData);
        }

        safeSetItem('allTeamsList', JSON.stringify(allTeams));
        // Broadcast to others so they can update their directory
        broadcast({ type: 'SYNC_TEAM_INFO', teamData });
        // Dispatch event for admin tab to update in real-time if on same browser
        window.dispatchEvent(new Event('teamsListUpdated'));
      } catch (e) {
        console.error('Failed to save to allTeamsList', e);
      }
    }
  }, [state]);

  // Initialize Peer
  useEffect(() => {
    if (!userProfile) return;

    const newPeer = customId ? new Peer(customId) : new Peer();
    newPeer.on('open', (id) => {
      console.log('My peer ID is: ' + id);
      setPeer(newPeer);
    });

    newPeer.on('connection', (conn) => {
      conn.on('open', () => {
        setConnections((prev) => [...prev, conn]);
        // Send current state to new member
        conn.send({ type: 'SYNC_STATE', state: stateRef.current });
      });

      conn.on('close', () => {
        setConnections((prev) => prev.filter((c) => c !== conn));
        // Mark member as offline
        setState((prev) => ({
          ...prev,
          members: prev.members.map((m) => 
            m.id === conn.metadata?.userId ? { ...m, isOnline: false } : m
          )
        }));
      });

      conn.on('data', (data: any) => {
        handleIncomingData(data as SyncEvent);
      });
    });

    return () => {
      newPeer.destroy();
    };
  }, [userProfile?.id]);

  const handleIncomingData = useCallback((event: SyncEvent) => {
    if (onEventRef.current) onEventRef.current(event);
    setState((prev) => {
      switch (event.type) {
        case 'SYNC_STATE':
          return event.state;
        case 'JOIN':
          if (!prev.members.find((m) => m.id === event.profile.id)) {
            return { ...prev, members: [...prev.members, event.profile] };
          }
          return prev;
        case 'UPDATE_PROFILE':
          return {
            ...prev,
            members: prev.members.map((m) =>
              m.id === event.profile.id ? event.profile : m
            ),
          };
        case 'UPDATE_TASKS':
          return { ...prev, tasks: event.tasks };
        case 'UPDATE_TEAM_TASK_POOL':
          return { ...prev, teamTaskPool: event.teamTaskPool };
        case 'UPDATE_SUBMISSIONS':
          return { ...prev, submissions: event.submissions };
        case 'UPDATE_BACKPACK':
          return { ...prev, backpack: event.backpack };
        case 'ADD_MESSAGE':
          return { ...prev, messages: [...prev.messages, event.message] };
        case 'CREATE_TEAM':
          return { ...prev, team: event.team };
        case 'DELETE_TEAM':
          // If this is my team, clear it
          if (prev.team?.inviteCode === event.teamId) {
            return {
              ...prev,
              team: undefined,
              members: [],
              tasks: [],
              teamTaskPool: [],
              submissions: [],
              messages: [],
            };
          }
          return prev;
        case 'UPDATE_GLOBAL_DRAW_LIST':
          safeSetItem('drawn_team_list', JSON.stringify(event.drawnTeamList));
          return prev;
        case 'UPDATE_GLOBAL_PVP_RECORDS':
          safeSetItem('global_pvp_draw_records', JSON.stringify(event.records));
          return prev;
        case 'UPDATE_AUTH_LOG':
          safeSetItem('admin_authorization_log', JSON.stringify(event.log));
          return prev;
        default:
          return prev;
      }
    });
  }, []);

  const broadcast = useCallback(
    (event: SyncEvent) => {
      connections.forEach((conn) => {
        if (conn.open) {
          conn.send(event);
        }
      });
      handleIncomingData(event);
    },
    [connections, handleIncomingData]
  );

  const joinRoom = useCallback(
    (targetRoomId: string) => {
      if (!peer || !userProfile) return;
      const conn = peer.connect(targetRoomId, { metadata: { userId: userProfile.id } });
      
      conn.on('open', () => {
        setConnections((prev) => [...prev, conn]);
        setRoomId(targetRoomId);
        conn.send({ type: 'JOIN', profile: userProfile });
      });

      conn.on('data', (data: any) => {
        handleIncomingData(data as SyncEvent);
      });

      conn.on('error', (err) => {
        console.error('Connection error:', err);
        // Clean up if connection failed
        setConnections((prev) => prev.filter((c) => c !== conn));
      });
    },
    [peer, userProfile, handleIncomingData]
  );

  const updateTasks = useCallback((tasks: Task[]) => broadcast({ type: 'UPDATE_TASKS', tasks }), [broadcast]);
  const updateTeamTaskPool = useCallback((teamTaskPool: Task[]) => broadcast({ type: 'UPDATE_TEAM_TASK_POOL', teamTaskPool }), [broadcast]);
  const updateSubmissions = useCallback((submissions: BandState['submissions']) => broadcast({ type: 'UPDATE_SUBMISSIONS', submissions }), [broadcast]);
  const updateBackpack = useCallback((backpack: BandState['backpack']) => broadcast({ type: 'UPDATE_BACKPACK', backpack }), [broadcast]);
  const addMessage = useCallback((message: Message) => broadcast({ type: 'ADD_MESSAGE', message }), [broadcast]);
  const updateProfile = useCallback((profile: UserProfile) => broadcast({ type: 'UPDATE_PROFILE', profile }), [broadcast]);
  const adminUpdatePaint = useCallback((userId: string, paintCount: number) => broadcast({ type: 'ADMIN_UPDATE_PAINT', userId, paintCount }), [broadcast]);
  const adminUpdateSubmission = useCallback((submission: Submission) => broadcast({ type: 'ADMIN_UPDATE_SUBMISSION', submission }), [broadcast]);
  const adminSyncTeams = useCallback((teamData: TeamData) => broadcast({ type: 'ADMIN_SYNC_TEAMS', teamData }), [broadcast]);
  const drawTeamCard = useCallback((senderName: string, card: Task) => broadcast({ type: 'DRAW_TEAM_CARD', senderName, card }), [broadcast]);
  const resetDrawCount = useCallback((targetUserId: string, resetType: 'personal' | 'team' | 'both') => broadcast({ type: 'RESET_DRAW_COUNT', targetUserId, resetType }), [broadcast]);
  const deleteTeam = useCallback((teamId: string, teamName: string) => broadcast({ type: 'DELETE_TEAM', teamId, teamName }), [broadcast]);
  const updateGlobalDrawList = useCallback((drawnTeamList: string[]) => broadcast({ type: 'UPDATE_GLOBAL_DRAW_LIST', drawnTeamList }), [broadcast]);
  const updateGlobalPvpRecords = useCallback((records: any[]) => broadcast({ type: 'UPDATE_GLOBAL_PVP_RECORDS', records }), [broadcast]);
  const updateAuthLog = useCallback((log: any[]) => broadcast({ type: 'UPDATE_AUTH_LOG', log }), [broadcast]);
  const createTeam = useCallback((team: BandState['team']) => {
    if (team) broadcast({ type: 'CREATE_TEAM', team });
  }, [broadcast]);

  return {
    state,
    peerId: peer?.id,
    roomId,
    joinRoom,
    updateTasks,
    updateTeamTaskPool,
    updateSubmissions,
    updateBackpack,
    addMessage,
    updateProfile,
    createTeam,
    adminUpdatePaint,
    adminUpdateSubmission,
    adminSyncTeams,
    drawTeamCard,
    resetDrawCount,
    deleteTeam,
    updateGlobalDrawList,
    updateGlobalPvpRecords,
    updateAuthLog,
  };
}
