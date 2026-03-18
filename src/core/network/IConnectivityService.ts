/**
 * IConnectivityService — abstraction over network connectivity detection.
 *
 * Hides the react-native-netinfo implementation.
 * Repositories use this to decide whether to hit the network or serve cached data.
 */
export interface IConnectivityService {
  isConnected(): Promise<boolean>;
  addConnectivityListener(listener: (isConnected: boolean) => void): () => void;
}
