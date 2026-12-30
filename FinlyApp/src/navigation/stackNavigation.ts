import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../constants/types';

let stackNavigation: NativeStackNavigationProp<RootStackParamList> | null = null;

export function setStackNavigation(navigation: NativeStackNavigationProp<RootStackParamList> | null): void {
  stackNavigation = navigation;
}

export function getStackNavigation(): NativeStackNavigationProp<RootStackParamList> | null {
  return stackNavigation;
}
