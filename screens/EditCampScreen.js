import React, { useEffect, useState } from 'react'
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
} from 'react-native'

import { supabase } from '../services/supabase'

export default function EditCampScreen({
  route,
  navigation,
}) {
  const { camp } = route.params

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

  useEffect(() => {
    loadCampData()
  }, [])

  const loadCampData = () => {
    setName(camp.name || '')
    setOrganizer(camp.organizer || '')
    setDate(camp.date || '')
    setVenue(camp.venue || '')
    setCity(camp.city || '')
    setContact(camp.contact || '')
    setDescription(camp.description || '')
  }

  const updateCamp = async () => {
    const { error } = await supabase
      .from('camps')
      .update({
        name,
        organizer,
        date,
        venue,
        city,
        contact,
        description,
      })
      .eq('id', camp.id)

    if (error) {
      alert(error.message)
      return
    }

    alert('Camp Updated Successfully')

    navigation.goBack()
  }

  const deleteCamp = async () => {
    const { error } = await supabase
      .from('camps')
      .delete()
      .eq('id', camp.id)

    if (error) {
      alert(error.message)
      return
    }

    alert('Camp Deleted')

    navigation.navigate('Camps')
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
        title="Update Camp"
        onPress={updateCamp}
      />

      <View style={{ marginTop: 15 }}>
        <Button
          title="Delete Camp"
          color="red"
          onPress={deleteCamp}
        />
      </View>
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