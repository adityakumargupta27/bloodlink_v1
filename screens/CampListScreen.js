import React, { useEffect, useState } from 'react'
import {
  FlatList,
  TouchableOpacity,
  Text,
  View,
} from 'react-native'

import { supabase } from '../services/supabase'

export default function CampListScreen({ navigation }) {
  const [camps, setCamps] = useState([])

  useEffect(() => {
    fetchCamps()
  }, [])

  const fetchCamps = async () => {
    const { data } = await supabase
      .from('camps')
      .select('*')

    setCamps(data)
  }

  return (
    <FlatList
      data={camps}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('CampDetail', {
              camp: item,
            })
          }
        >
          <View
            style={{
              padding: 15,
              borderWidth: 1,
              margin: 10,
            }}
          >
            <Text>{item.name}</Text>
            <Text>{item.city}</Text>
            <Text>{item.date}</Text>
          </View>
        </TouchableOpacity>
      )}
    />
  )
}