/**
 * index.js — the React Native entry point.
 *
 * This file is kept intentionally minimal:
 * - Registers the App component with AppRegistry
 * - All initialization logic lives in App.tsx
 *
 * react-native-gesture-handler must be imported first
 * (before any navigation or gesture code).
 */
import 'react-native-gesture-handler';
import {AppRegistry} from 'react-native';
import App from './src/App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);
