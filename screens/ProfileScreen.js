import React, { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import { supabase } from '../services/supabase'

export default function ProfileScreen() {
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    getProfile()
  }, [])

  const getProfile = async () => {
    const user = (await supabase.auth.getUser()).data.user

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    setProfile(data)
  }

  if (!profile) return null

  return (
    <View style={{ padding: 20 }}>
      <Text>{profile.full_name}</Text>
      <Text>{profile.email}</Text>
      <Text>{profile.blood_group}</Text>
      <Text>{profile.city}</Text>
    </View>
  )
}