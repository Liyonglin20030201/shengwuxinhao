import React, { createContext, useContext, useReducer, useCallback, useRef } from 'react';
import { generateECGData, generateVitalsData, generateHistoryItem } from '../utils/dataGenerator';

const initialState = {
  ecgData: [],
  heartRate: 72,
  hrvIndex: 65,
  temperature: 36.5,
  signalSource: 'bluetooth',
  isConnected: true,
  isCalibrating: false,
  connectionStatus: 'connected',
  latency: 15,
  signalMapping: {
    heartRateToHue: true,
    heartRateToSpeed: false,
    heartRateToPatternType: false,
    hrvToComplexity: true,
    temperatureToHue: false,
    temperatureToSpeed: true,
    temperatureToPatternType: true,
  },
  activePreset: 'neon-pulse',
  history: [],
  canvasData: {
    particles: [],
    hues: [],
  },
};

const BioSignalContext = createContext();

const ACTION_TYPES = {
  UPDATE_ECG_DATA: 'UPDATE_ECG_DATA',
  UPDATE_VITALS: 'UPDATE_VITALS',
  SET_SIGNAL_SOURCE: 'SET_SIGNAL_SOURCE',
  SET_CALIBRATING: 'SET_CALIBRATING',
  UPDATE_CONNECTION: 'UPDATE_CONNECTION',
  UPDATE_SIGNAL_MAPPING: 'UPDATE_SIGNAL_MAPPING',
  SET_ACTIVE_PRESET: 'SET_ACTIVE_PRESET',
  ADD_HISTORY_ITEM: 'ADD_HISTORY_ITEM',
  UPDATE_CANVAS_DATA: 'UPDATE_CANVAS_DATA',
  CALIBRATE: 'CALIBRATE',
};

function reducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.UPDATE_ECG_DATA:
      return {
        ...state,
        ecgData: [...state.ecgData.slice(-500), ...action.payload],
      };
    case ACTION_TYPES.UPDATE_VITALS:
      return {
        ...state,
        ...action.payload,
      };
    case ACTION_TYPES.SET_SIGNAL_SOURCE:
      return {
        ...state,
        signalSource: action.payload,
      };
    case ACTION_TYPES.SET_CALIBRATING:
      return {
        ...state,
        isCalibrating: action.payload,
      };
    case ACTION_TYPES.UPDATE_CONNECTION:
      return {
        ...state,
        ...action.payload,
      };
    case ACTION_TYPES.UPDATE_SIGNAL_MAPPING:
      return {
        ...state,
        signalMapping: {
          ...state.signalMapping,
          ...action.payload,
        },
      };
    case ACTION_TYPES.SET_ACTIVE_PRESET:
      return {
        ...state,
        activePreset: action.payload,
      };
    case ACTION_TYPES.ADD_HISTORY_ITEM:
      return {
        ...state,
        history: [action.payload, ...state.history].slice(0, 50),
      };
    case ACTION_TYPES.UPDATE_CANVAS_DATA:
      return {
        ...state,
        canvasData: {
          ...state.canvasData,
          ...action.payload,
        },
      };
    default:
      return state;
  }
}

export function BioSignalProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const dataIntervalRef = useRef(null);

  const startDataStream = useCallback(() => {
    if (dataIntervalRef.current) clearInterval(dataIntervalRef.current);

    dataIntervalRef.current = setInterval(() => {
      const ecgPoints = generateECGData(10);
      dispatch({ type: ACTION_TYPES.UPDATE_ECG_DATA, payload: ecgPoints });

      const vitals = generateVitalsData(state.heartRate, state.hrvIndex, state.temperature);
      dispatch({ type: ACTION_TYPES.UPDATE_VITALS, payload: vitals });
    }, 50);
  }, [state.heartRate, state.hrvIndex, state.temperature]);

  const stopDataStream = useCallback(() => {
    if (dataIntervalRef.current) {
      clearInterval(dataIntervalRef.current);
      dataIntervalRef.current = null;
    }
  }, []);

  const setSignalSource = useCallback((source) => {
    dispatch({ type: ACTION_TYPES.SET_SIGNAL_SOURCE, payload: source });
  }, []);

  const startCalibration = useCallback(() => {
    dispatch({ type: ACTION_TYPES.SET_CALIBRATING, payload: true });
    setTimeout(() => {
      dispatch({ type: ACTION_TYPES.SET_CALIBRATING, payload: false });
    }, 3000);
  }, []);

  const toggleConnection = useCallback(() => {
    if (state.isConnected) {
      stopDataStream();
      dispatch({
        type: ACTION_TYPES.UPDATE_CONNECTION,
        payload: { isConnected: false, connectionStatus: 'disconnected' },
      });
    } else {
      startDataStream();
      dispatch({
        type: ACTION_TYPES.UPDATE_CONNECTION,
        payload: { isConnected: true, connectionStatus: 'connected' },
      });
    }
  }, [state.isConnected, startDataStream, stopDataStream]);

  const updateSignalMapping = useCallback((mapping) => {
    dispatch({ type: ACTION_TYPES.UPDATE_SIGNAL_MAPPING, payload: mapping });
  }, []);

  const setActivePreset = useCallback((preset) => {
    dispatch({ type: ACTION_TYPES.SET_ACTIVE_PRESET, payload: preset });
  }, []);

  const saveCurrentArtwork = useCallback(() => {
    const historyItem = generateHistoryItem({
      heartRate: state.heartRate,
      hrvIndex: state.hrvIndex,
      temperature: state.temperature,
    });
    dispatch({ type: ACTION_TYPES.ADD_HISTORY_ITEM, payload: historyItem });
  }, [state.heartRate, state.hrvIndex, state.temperature]);

  const updateCanvasData = useCallback((data) => {
    dispatch({ type: ACTION_TYPES.UPDATE_CANVAS_DATA, payload: data });
  }, []);

  const value = {
    ...state,
    startDataStream,
    stopDataStream,
    setSignalSource,
    startCalibration,
    toggleConnection,
    updateSignalMapping,
    setActivePreset,
    saveCurrentArtwork,
    updateCanvasData,
  };

  return (
    <BioSignalContext.Provider value={value}>
      {children}
    </BioSignalContext.Provider>
  );
}

export function useBioSignal() {
  const context = useContext(BioSignalContext);
  if (!context) {
    throw new Error('useBioSignal must be used within a BioSignalProvider');
  }
  return context;
}
