/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NewAppScreen } from '@react-native/new-app-screen';
import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

function App() {
  const [size, setSize] = useState(80);
  const [position, setPosition] = useState({
    x: 0,
    y: 0,
  });

  const intervalRef = useRef<NodeJS.Timeout>(null);
  const createCircle = (x: number, y: number) => {
    setPosition({
      x,
      y,
    });

    intervalRef.current = setInterval(() => {
      setSize(prev => {
        if (prev > 10) {
          return prev - 5;
        } else {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setSize(80);

            createAndCallTheFunction();
          }
        }

        return prev;
      });
    }, 200);
  };
  const getRandomNumber = (min = 0, max = 400) => {
    return Math.floor(Math.random() * (max - min + 1) + min);
  };
  const createAndCallTheFunction = () => {
    const x = getRandomNumber();
    const y = getRandomNumber();
    createCircle(x, y);
  };
  useEffect(() => {
    createAndCallTheFunction();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);
  return (
    <View style={styles.container}>
      <View
        style={{
          height: size,
          width: size,
          borderRadius: size / 2,
          borderWidth: 1,
          backgroundColor: 'red',
          position: 'absolute',
          top: position.y - size / 2,
          left: position.x - size / 2,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flatListStyle: { marginTop: 12 },

  container: {
    flex: 1,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});

export default App;
