import React, { useEffect, useState } from 'react'
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
  Switch,
  Text,
} from 'react-native'

import { supabase } from '../services/supabase'

export default function EditProfileScreen({ navigation }) {
  const [loading, setLoading] = useState(false)

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [bloodGroup, setBloodGroup] = useState('')
  const [city, setCity] = useState('')
  const [about, setAbout] = useState('')
  const [availability, setAvailability] =
    useState(true)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const user =
      (await supabase.auth.getUser()).data.user

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      alert(error.message)
      return
    }

    setFullName(data.full_name || '')
    setPhone(data.phone || '')
    setBloodGroup(data.blood_group || '')
    setCity(data.city || '')
    setAbout(data.about || '')
    setAvailability(data.availability)
  }

  const updateProfile = async () => {
    setLoading(true)

    const user =
      (await supabase.auth.getUser()).data.user

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        phone,
        blood_group: bloodGroup,
        city,
        about,
        availability,
      })
      .eq('id', user.id)

    setLoading(false)

    if (error) {
      alert(error.message)
      return
    }

    alert('Profile Updated')

    navigation.goBack()
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TextInput
        placeholder="Full Name"
        value={fullName}
        onChangeText={setFullName}
        style={styles.input}
      />

      <TextInput
        placeholder="Phone Number"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
        keyboardType="phone-pad"
      />

      <TextInput
        placeholder="Blood Group"
        value={bloodGroup}
        onChangeText={setBloodGroup}
        style={styles.input}
      />

      <TextInput
        placeholder="City"
        value={city}
        onChangeText={setCity}
        style={styles.input}
      />

      <TextInput
        placeholder="About"
        value={about}
        onChangeText={setAbout}
        style={[styles.input, { height: 100 }]}
        multiline
      />

      <View style={styles.switchContainer}>
        <Text style={styles.switchText}>
          Available for Donation
        </Text>

        <Switch
          value={availability}
          onValueChange={setAvailability}
        />
      </View>

      <Button
        title={
          loading
            ? 'Updating...'
            : 'Update Profile'
        }
        onPress={updateProfile}
      />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: '#fff',
  },

  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  switchText: {
    fontSize: 16,
  },
})