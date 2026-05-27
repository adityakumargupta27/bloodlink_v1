import React, { useEffect, useState } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import LoginScreen from '../screens/LoginScreen'
import SignupScreen from '../screens/SignupScreen'
import HomeScreen from '../screens/HomeScreen'
import ProfileScreen from '../screens/ProfileScreen'
import DonorListScreen from '../screens/DonorListScreen'
import SeekerListScreen from '../screens/SeekerListScreen'
import CampListScreen from '../screens/CampListScreen'
import CampDetailScreen from '../screens/CampDetailScreen'

import { supabase } from '../services/supabase'

const Stack = createNativeStackNavigator()

export default function AppNavigator() {
  const [session, setSession] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
  }, [])

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {session ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Donors" component={DonorListScreen} />
            <Stack.Screen name="Seekers" component={SeekerListScreen} />
            <Stack.Screen name="Camps" component={CampListScreen} />
            <Stack.Screen name="CampDetail" component={CampDetailScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}