import React from 'react';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function CustomMapView({ children, ...props }) {
  return <MapView {...props}>{children}</MapView>;
}

export { Marker, PROVIDER_GOOGLE };
