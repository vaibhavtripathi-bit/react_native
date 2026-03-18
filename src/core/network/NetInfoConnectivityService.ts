import NetInfo, {NetInfoSubscription} from '@react-native-community/netinfo';
import {IConnectivityService} from './IConnectivityService';

/**
 * NetInfoConnectivityService — concrete implementation using @react-native-community/netinfo.
 *
 * Note: react-native-netinfo is the package name in package.json but the import
 * path is @react-native-community/netinfo (the community package).
 */
export class NetInfoConnectivityService implements IConnectivityService {
  async isConnected(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected ?? false;
  }

  addConnectivityListener(listener: (isConnected: boolean) => void): () => void {
    const subscription: NetInfoSubscription = NetInfo.addEventListener(state => {
      listener(state.isConnected ?? false);
    });
    return () => subscription();
  }
}
