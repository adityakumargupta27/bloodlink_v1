import React from 'react'
import { View, Button, StyleSheet } from 'react-native'
import { supabase } from '../services/supabase'

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Button
        title="Find Donors"
        onPress={() => navigation.navigate('Donors')}
      />

      <Button
        title="Find Seekers"
        onPress={() => navigation.navigate('Seekers')}
      />

      <Button
        title="Blood Camps"
        onPress={() => navigation.navigate('Camps')}
      />

      <Button
        title="My Profile"
        onPress={() => navigation.navigate('Profile')}
      />

      <Button
        title="Logout"
        onPress={() => supabase.auth.signOut()}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 15,
    justifyContent: 'center',
    padding: 20,
  },
})