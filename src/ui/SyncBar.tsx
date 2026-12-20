import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useSyncPulling } from '../lib/syncRunner'
import { colors } from './theme'

// A thin bar sliding across the top of the window while Sync fetches changes from your other
// devices, so you know they're on the way. Stays at least a moment so a quick sync doesn't flicker.

const NATIVE = Platform.OS !== 'web'
const MIN_MS = 700

export function SyncBar() {
  const pulling = useSyncPulling()
  const insets = useSafeAreaInsets()
  const [shown, setShown] = useState(false)
  const since = useRef(0)
  const opacity = useRef(new Animated.Value(0)).current
  const slide = useRef(new Animated.Value(0)).current
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (pulling) {
      since.current = Date.now()
      setShown(true)
      return
    }
    const t = setTimeout(() => setShown(false), Math.max(0, MIN_MS - (Date.now() - since.current)))
    return () => clearTimeout(t)
  }, [pulling])

  useEffect(() => {
    Animated.timing(opacity, { toValue: shown ? 1 : 0, duration: shown ? 120 : 260, useNativeDriver: NATIVE }).start()
    if (!shown) return
    slide.setValue(0)
    const loop = Animated.loop(Animated.timing(slide, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.cubic), useNativeDriver: NATIVE }))
    loop.start()
    return () => loop.stop()
  }, [shown, opacity, slide])

  const seg = Math.max(80, width * 0.35)
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLabel={shown ? 'Syncing changes' : undefined}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ position: 'absolute', top: insets.top, left: 0, right: 0, height: 3, overflow: 'hidden', opacity, zIndex: 1000 }}
    >
      <View style={{ ...StyleFill, backgroundColor: colors.accent, opacity: 0.18 }} />
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: seg,
          borderRadius: 2,
          backgroundColor: colors.accent,
          transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-seg, width] }) }]
        }}
      />
    </Animated.View>
  )
}

const StyleFill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const
