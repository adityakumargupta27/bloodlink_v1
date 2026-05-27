import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
} from 'react-native'

import { supabase } from '../services/supabase'

export default function DonorListScreen() {
  const [donors, setDonors] = useState([])

  useEffect(() => {
    fetchDonors()
  }, [])

  const fetchDonors = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'donor')

    setDonors(data)
  }

  return (
    <FlatList
      data={donors}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View
          style={{
            padding: 15,
            borderWidth: 1,
            margin: 10,
          }}
        >
          <Text>{item.full_name}</Text>
          <Text>{item.blood_group}</Text>
          <Text>{item.city}</Text>
          <Text>{item.phone}</Text>
        </View>
      )}
    />
  )
}