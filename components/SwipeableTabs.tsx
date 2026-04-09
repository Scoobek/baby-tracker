import { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PagerView from 'react-native-pager-view';

import SyncIndicator from './SyncIndicator';
import HomeScreen from '../app/(tabs)/index';
import HistoryScreen from '../app/(tabs)/history';
import StatsScreen from '../app/(tabs)/stats';

const TABS = [
    { name: 'Dziś', icon: '🏠' },
    { name: 'Historia', icon: '📅' },
    { name: 'Statystyki', icon: '📊' },
];

const SCREENS = [HomeScreen, HistoryScreen, StatsScreen];

export default function SwipeableTabs() {
    const pagerRef = useRef<PagerView>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    function handleTabPress(index: number) {
        pagerRef.current?.setPage(index);
        setActiveIndex(index);
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{TABS[activeIndex].name}</Text>
                <SyncIndicator />
            </View>

            <PagerView
                ref={pagerRef}
                style={styles.pager}
                initialPage={0}
                onPageSelected={(e) => setActiveIndex(e.nativeEvent.position)}
            >
                {SCREENS.map((Screen, i) => (
                    <View key={i} style={styles.page}>
                        <Screen />
                    </View>
                ))}
            </PagerView>

            <View style={styles.tabBar}>
                {TABS.map((tab, i) => (
                    <TouchableOpacity
                        key={i}
                        style={styles.tabItem}
                        onPress={() => handleTabPress(i)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.tabIcon}>{tab.icon}</Text>
                        <Text style={[styles.tabLabel, activeIndex === i && styles.tabLabelActive]}>
                            {tab.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#ddd',
    },
    headerTitle: { fontSize: 17, fontWeight: '600', color: '#222' },
    pager: { flex: 1 },
    page: { flex: 1 },
    tabBar: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: '#ddd',
        paddingBottom: 4,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 8,
        gap: 2,
    },
    tabIcon: { fontSize: 22 },
    tabLabel: { fontSize: 11, color: '#999' },
    tabLabelActive: { color: '#4A90E2', fontWeight: '600' },
});