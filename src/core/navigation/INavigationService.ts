import {RootStackParamList, RouteName} from './Routes';

/**
 * INavigationService — navigation abstraction interface.
 *
 * Components and use cases that need to trigger navigation
 * depend on this interface, not on React Navigation directly.
 * This makes navigation logic testable without a real navigator.
 */
export interface INavigationService {
  navigate<T extends RouteName>(
    screen: T,
    params?: RootStackParamList[T extends keyof RootStackParamList ? T : never],
  ): void;
  goBack(): void;
  reset(screen: RouteName): void;
  canGoBack(): boolean;
}
