import React from 'react'
import { View, Text } from 'react-native'

export default function CampDetailScreen({ route }) {
  const { camp } = route.params

  return (
    <View style={{ padding: 20 }}>
      <Text>{camp.name}</Text>
      <Text>{camp.organizer}</Text>
      <Text>{camp.venue}</Text>
      <Text>{camp.description}</Text>
    </View>
  )
}