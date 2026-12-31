import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';

interface Props {
  testID?: string;
}

/** Centered full-screen loading spinner shared by screen load states. */
export default function ScreenLoading({ testID }: Props) {
  const { activeColors: c } = useConfig();
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={c.primary} testID={testID} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
