import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ListRenderItem,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewToken,
} from 'react-native';


const { width, height } = Dimensions.get('window');

type OnboardingSlide = {
  key: string;
  title: string;
  subtitle: string;
  image: any;
};

const SLIDES: OnboardingSlide[] = [
  {
    key: 'problem',
    title: 'The Problem',
    subtitle: 'Women deserve financial freedom without barriers',
    image: require('../assets/images/illustrate.png'), // Placeholder for the 3D woman
  },
  {
    key: 'solution',
    title: 'The Solution',
    subtitle: 'Introducing our all-in-one finance app built for women.',
    image: require('../assets/images/illustrate2.png'),
  },
  {
    key: 'mission',
    title: 'Our Mission',
    subtitle: 'Empower every woman to take control of her financial future.',
    image: require('../assets/images/illustrate.png'),
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const viewabilityConfig = useMemo(
    () => ({
      viewAreaCoveragePercentThreshold: 60,
    }),
    []
  );

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setCurrentSlide(viewableItems[0].index);
    }
  });

  const handleNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: currentSlide + 1, animated: true });
    } else {
      router.replace('/signin');
    }
  };

  const handleSkip = () => {
    router.replace('/signin');
  };

  const renderItem: ListRenderItem<OnboardingSlide> = ({ item }) => (
    <View style={[styles.slide, { width }]}>
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          <Image source={item.image} style={styles.illustration} resizeMode="contain" />
        </View>

        <View style={styles.textSection}>
          <Text style={styles.slideTitle}>{item.title}</Text>
          <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
        </View>

        {/* Footer inside the card as per design */}
        <View style={styles.cardFooter}>
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>

          <View style={styles.dots}>
            {SLIDES.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index === currentSlide ? styles.dotActive : styles.dotInactive,
                ]}
              />
            ))}
          </View>

          <TouchableOpacity onPress={handleNext}>
            <Text style={styles.nextText}>
              {currentSlide === SLIDES.length - 1 ? 'Start' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Background Split */}
      <View style={styles.topBackground} />
      <View style={styles.bottomBackground}>
        <LinearGradient
          colors={['#6A85F6', '#7B68EE']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        onViewableItemsChanged={onViewableItemsChanged.current}
        viewabilityConfig={viewabilityConfig}
        contentContainerStyle={styles.flatListContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#5BAAFF', // Top color
  },
  topBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: '#5BAAFF', // Matches top part of gradient/design
  },
  bottomBackground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  flatListContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  slide: {
    width: width,
    height: height,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40, // Add padding to avoid safe areas clipping
  },
  card: {
    width: '100%',
    height: '85%', // Occupy most of the screen
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  illustration: {
    width: 200,
    height: 300,
  },
  textSection: {
    alignItems: 'center',
    marginBottom: 40,
    width: '100%',
  },
  slideTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 12,
    textAlign: 'center',
  },
  slideSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: '80%',
  },
  cardFooter: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  skipText: {
    color: '#C7C7CC', // Light grey
    fontSize: 16,
    fontWeight: '500',
  },
  nextText: {
    color: '#5F7AF0', // Blue
    fontSize: 16,
    fontWeight: '600',
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotInactive: {
    backgroundColor: '#E5E5EA',
  },
  dotActive: {
    backgroundColor: '#5F7AF0',
  },
});
