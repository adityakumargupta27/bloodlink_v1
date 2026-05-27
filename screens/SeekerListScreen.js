import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native'

import { supabase } from '../services/supabase'

export default function SeekerListScreen() {
  const [seekers, setSeekers] = useState([])

  useEffect(() => {
    fetchSeekers()
  }, [])

  const fetchSeekers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'seeker')

    if (error) {
      alert(error.message)
      return
    }

    setSeekers(data)
  }

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>
        {item.full_name}
      </Text>

      <Text>
        Blood Group: {item.blood_group}
      </Text>

      <Text>
        City: {item.city}
      </Text>

      <Text>
        Phone: {item.phone}
      </Text>

      <Text>
        Availability:
        {item.availability
          ? ' Available'
          : ' Not Available'}
      </Text>
    </View>
  )

  return (
    <View style={styles.container}>
      <FlatList
        data={seekers}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No seekers found
          </Text>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },

  card: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    elevation: 2,
  },

  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
})