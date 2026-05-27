import React, { useState } from 'react'
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
} from 'react-native'

import { supabase } from '../services/supabase'

export default function AddCampScreen({
  navigation,
}) {
  const [name, setName] = useState('')
  const [organizer, setOrganizer] =
    useState('')
  const [date, setDate] = useState('')
  const [venue, setVenue] = useState('')
  const [city, setCity] = useState('')
  const [contact, setContact] =
    useState('')
  const [description, setDescription] =
    useState('')

  const addCamp = async () => {
    if (
      !name ||
      !organizer ||
      !date ||
      !venue ||
      !city
    ) {
      alert('Please fill all required fields')
      return
    }

    const user =
      (await supabase.auth.getUser()).data.user

    const { error } = await supabase
      .from('camps')
      .insert([
        {
          name,
          organizer,
          date,
          venue,
          city,
          contact,
          description,
          created_by: user.id,
        },
      ])

    if (error) {
      alert(error.message)
      return
    }

    alert('Camp Added Successfully')

    navigation.goBack()
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TextInput
        placeholder="Camp Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <TextInput
        placeholder="Organizer"
        value={organizer}
        onChangeText={setOrganizer}
        style={styles.input}
      />

      <TextInput
        placeholder="Date"
        value={date}
        onChangeText={setDate}
        style={styles.input}
      />

      <TextInput
        placeholder="Venue"
        value={venue}
        onChangeText={setVenue}
        style={styles.input}
      />

      <TextInput
        placeholder="City"
        value={city}
        onChangeText={setCity}
        style={styles.input}
      />

      <TextInput
        placeholder="Contact Number"
        value={contact}
        onChangeText={setContact}
        style={styles.input}
        keyboardType="phone-pad"
      />

      <TextInput
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        style={[styles.input, styles.textArea]}
        multiline
      />

      <Button
        title="Add Camp"
        onPress={addCamp}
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
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },

  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
})