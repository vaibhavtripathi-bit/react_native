import {createNavigationContainerRef, CommonActions} from '@react-navigation/native';
import {RootStackParamList, RouteName} from './Routes';
import {INavigationService} from './INavigationService';

/**
 * NavigationService — imperative navigation outside of React components.
 *
 * React Navigation's useNavigation hook only works inside components.
 * This service uses a ref to the NavigationContainer so we can navigate
 * from anywhere: use cases, notification handlers, deep link processors.
 *
 * The ref is attached to <NavigationContainer ref={navigationRef}> in AppNavigator.
 */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export class NavigationService implements INavigationService {
  navigate<T extends RouteName>(
    screen: T,
    params?: RootStackParamList[T extends keyof RootStackParamList ? T : never],
  ): void {
    if (navigationRef.isReady()) {
      navigationRef.navigate(screen as never, params as never);
    }
  }

  goBack(): void {
    if (navigationRef.isReady() && navigationRef.canGoBack()) {
      navigationRef.goBack();
    }
  }

  reset(screen: RouteName): void {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: screen}],
        }),
      );
    }
  }

  canGoBack(): boolean {
    return navigationRef.isReady() ? navigationRef.canGoBack() : false;
  }
}

export const navigationService = new NavigationService();
