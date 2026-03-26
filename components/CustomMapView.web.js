import React, { useEffect, useMemo, useRef, useState, createContext, useContext } from 'react';
import { View, StyleSheet } from 'react-native';

const PROVIDER_GOOGLE = 'google';

const MapCtx = createContext(null);

function loadGoogleMaps(apiKey) {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.google && window.google.maps) return Promise.resolve(window.google.maps);
  return new Promise((resolve, reject) => {
    const existing = document.getElementById('gmaps-js');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google.maps));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.id = 'gmaps-js';
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=quarterly`;
    script.onload = () => resolve(window.google.maps);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

const Marker = ({ coordinate }) => {
  const ctx = useContext(MapCtx);
  useEffect(() => {
    if (!ctx || !coordinate) return;
    ctx.register(coordinate);
    return () => ctx.unregister(coordinate);
  }, [ctx, coordinate]);
  return null;
};

function zoomFromDelta(delta) {
  if (!delta) return 14;
  const z = Math.round(Math.log2(360 / delta));
  return Math.max(1, Math.min(20, z));
}

const CustomMapView = ({ children, initialRegion, center, style, googleMapsApiKey }) => {
  const containerRef = useRef(null);
  const [gmaps, setGmaps] = useState(null);
  const [map, setMap] = useState(null);
  const markersRef = useRef([]);

  const apiKey = googleMapsApiKey || (typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY : undefined);

  const register = coord => {
    markersRef.current = [...markersRef.current, coord];
    if (gmaps && map) {
      new gmaps.Marker({ position: { lat: coord.latitude, lng: coord.longitude }, map });
    }
  };
  const unregister = coord => {
    markersRef.current = markersRef.current.filter(m => m !== coord);
  };

  useEffect(() => {
    if (!apiKey) return;
    let mounted = true;
    loadGoogleMaps(apiKey)
      .then(maps => {
        if (!mounted) return;
        setGmaps(maps);
      })
      .catch(() => {
        setGmaps(null);
      });
    return () => (mounted = false);
  }, [apiKey]);

  useEffect(() => {
    if (!gmaps || !containerRef.current || map) return;
    const lat = (center?.latitude ?? initialRegion?.latitude) || 0;
    const lng = (center?.longitude ?? initialRegion?.longitude) || 0;
    const zoom = zoomFromDelta(initialRegion?.latitudeDelta) || 14;
    const m = new gmaps.Map(containerRef.current, {
      center: { lat, lng },
      zoom,
      disableDefaultUI: true,
      zoomControl: true,
      gestureHandling: 'greedy',
    });
    setMap(m);
    // draw any queued markers
    markersRef.current.forEach(c => new gmaps.Marker({ position: { lat: c.latitude, lng: c.longitude }, map: m }));
  }, [gmaps, containerRef.current]);

  useEffect(() => {
    if (!gmaps || !map) return;
    const lat = (center?.latitude ?? initialRegion?.latitude) || 0;
    const lng = (center?.longitude ?? initialRegion?.longitude) || 0;
    map.setCenter({ lat, lng });
  }, [gmaps, map, center?.latitude, center?.longitude]);

  if (!apiKey) {
    const lat = (center?.latitude ?? initialRegion?.latitude) || 0;
    const lng = (center?.longitude ?? initialRegion?.longitude) || 0;
    const zoom = zoomFromDelta(initialRegion?.latitudeDelta) || 14;
    const src = `https://maps.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;
    return (
      <View style={[style, styles.container]}>
        {React.createElement('iframe', {
          title: 'web-map',
          src,
          style: {
            border: 0,
            width: '100%',
            height: '100%',
            borderRadius: 16,
          },
          loading: 'lazy',
          referrerPolicy: 'no-referrer-when-downgrade',
        })}
        <View style={styles.hidden}>{children}</View>
      </View>
    );
  }

  return (
    <MapCtx.Provider value={{ register, unregister }}>
      <View style={[style, styles.container]}>
        <div ref={containerRef} style={{ width: '100%', height: '100%', borderRadius: 16 }} />
        <View style={styles.hidden}>{children}</View>
      </View>
    </MapCtx.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  hidden: {
    display: 'none',
  },
});

export default CustomMapView;
export { Marker, PROVIDER_GOOGLE };
