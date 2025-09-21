import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { SAMPLE_EVENTS } from './constant';
import { formatOvers } from './constant';

export default function App() {
  const [score, setScore] = useState({ runs: 0, wickets: 0, balls: 0, overs: 0, ballsThisOver: 0 });
  const [batsmen, setBatsmen] = useState([
    { name: 'Rahul Ranjan', runs: 0, balls: 0, striker: true },
    { name: 'Rhythm Sharma', runs: 0, balls: 0, striker: false },
  ]);
  const [commentary, setCommentary] = useState([]);

  useEffect(() => {
    // CreateSimulator will trigger a random event and handleEvent will update the match status accordingly.
    const sim = createSimulator(handleEvent);
    sim.start();
    return () => sim.stop();
  }, []);

  function pushCommentary(item) {
    //we are pushing at the top so that latest commentary is visible first and we have inverted the flatlist 
    setCommentary(prev => [{ ...item, id: Date.now().toString() + Math.random() }, ...prev]);
  }

  function createSimulator(onEvent) {
    let interval = null;
    let idx = 0;
    function start() {
      interval = setInterval(() => {
        const pick = SAMPLE_EVENTS[Math.floor(Math.random() * SAMPLE_EVENTS.length)];
        const ev = JSON.parse(JSON.stringify(pick));
        if (ev.type === 'BALL' || ev.type === 'BOUNDARY') {
          ev.payload.runs = ev.payload.runs || 0;
        }
        onEvent(ev);
        idx++;
        if (idx % 6 === 0) {
          onEvent({ type: 'BOUNDARY', payload: { runs: 6, commentary: 'SIX! Monster strike!' } });
        }
      }, 2200);
    }
    function stop() {
      if (interval) clearInterval(interval);
      interval = null;
    }
    return { start, stop };
  }

  function handleEvent(event) {
    const { type, payload } = event;
    const now = new Date().toLocaleTimeString();
    const baseItem = { type, payload, time: now };

    if (type === 'BALL' || type === 'BOUNDARY') {
      const runs = payload.runs ?? 0;
      setScore(prev => {
        let next = { ...prev };
        next.runs += runs;
        next.ballsThisOver += 1;
        if (next.ballsThisOver >= 6) {
          next.overs += 1;
          next.ballsThisOver = 0;
        }
        return next;
      });

      setBatsmen(prev => {
        const copy = [...prev];
        const strikerIndex = copy.findIndex(b => b.striker);
        if (strikerIndex === -1) return copy;
        copy[strikerIndex].runs += runs;
        copy[strikerIndex].balls += 1;
        if (runs % 2 === 1) {
          copy.forEach(b => (b.striker = !b.striker));
        }
        return copy;
      });

      const comment = { ...baseItem, id: 'c_' + Date.now() + Math.random(), title: payload.commentary || (runs + ' run(s)') };
      pushCommentary(comment);
      return;
    }

    if (type === 'WICKET') {
      setScore(prev => ({ ...prev, wickets: prev.wickets + 1 }));
      setBatsmen(prev => {
        let copy = [...prev];
        const outIdx = copy.findIndex(b => b.name === payload.playerOut);
        if (outIdx !== -1) {
          const wasStriker = copy[outIdx].striker;
          copy[outIdx] = { name: 'Rahul Gandhi', runs: 0, balls: 0, striker: wasStriker };
        } else {
          copy = copy.map(b => ({ ...b }));
          copy[1] = { name: 'Narendra Modi', runs: 0, balls: 0, striker: false };
        }
        return copy;
      });

      const comment = { ...baseItem, id: 'c_' + Date.now() + Math.random(), title: payload.commentary || 'WICKET!' };
      pushCommentary(comment);
      return;
    }

    if (type === 'MATCH_STATUS') {
      const comment = { ...baseItem, id: 'c_' + Date.now() + Math.random(), title: payload.summary || payload.status };
      pushCommentary(comment);
      return;
    }

    const comment = { ...baseItem, id: 'c_' + Date.now() + Math.random(), title: payload.commentary || 'Unknown event' };
    pushCommentary(comment);
  }

  const Header = () => {
    return (
      <>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Match Commentary</Text>
        </View>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreText}>{score.runs}/{score.wickets}</Text>
          <Text style={styles.oversText}>({formatOvers(score)} ov)</Text>
        </View>
        <View style={styles.batsmenRow}>
          {batsmen.map((b, i) => (
            <View key={i} style={[styles.batsmanBox, b.striker ? styles.strikerBox : null]}>
              <Text style={styles.batsmanName}>{b.name}{b.striker ? ' *' : ''}</Text>
              <Text style={styles.batsmanStat}>{b.runs} ({b.balls})</Text>
            </View>
          ))}
        </View>
      </>
    );
  };

  const RenderEvent = ({ item }) => {
    const commonStyle = [styles.card];

    if (item.type === 'WICKET') {
      return (
        <View style={[commonStyle, ]}>
          <View style={[styles.cardInner, styles.wicketCard]}>
            <Text style={styles.cardTitle}>WICKET</Text>
            <Text style={styles.cardText}>{item.payload.playerOut} — {item.payload.dismissal}</Text>
            <Text style={styles.cardComment}>{item.payload.commentary}</Text>
            <Text style={styles.cardTime}>{item.time}</Text>
          </View>
        </View>
      );
    }

    if (item.type === 'BOUNDARY') {
      return (
        <View style={commonStyle}>
          <View style={[styles.cardInner, styles.boundaryCard]}>
            <Text style={styles.cardTitle}>Boundary {item.payload.runs}</Text>
            <Text style={styles.cardComment}>{item.payload.commentary}</Text>
            <Text style={styles.cardTime}>{item.time}</Text>
          </View>
        </View>
      );
    }

    if (item.type === 'MATCH_STATUS') {
      return (
        <View style={commonStyle}>
          <View style={[styles.cardInner, styles.statusCard]}>
            <Text style={styles.cardTitle}>{item.payload.status}</Text>
            <Text style={styles.cardComment}>{item.payload.summary}</Text>
            <Text style={styles.cardTime}>{item.time}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={commonStyle}>
        <View style={styles.cardInner}>
          <Text style={styles.cardTitle}>{item.type}</Text>
          <Text style={styles.cardComment}>{item.payload.commentary || item.title}</Text>
          <Text style={styles.cardTime}>{item.time}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Header />
      <FlatList
        data={commentary}
        renderItem={({ item }) => <RenderEvent item={item} />}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 14 }}
        inverted
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F7F9FC'
  },
  header: {
    paddingTop: 40,
    backgroundColor: '#1E3A8A',
    alignItems: 'center',
    paddingBottom:10
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700'
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    backgroundColor: '#E0E7FF',
    paddingVertical: 10
  },
  scoreText: { fontSize: 30, fontWeight: '800', color: '#111827' },
  oversText: { color: '#374151', marginLeft: 6, fontSize: 14 },
  batsmenRow: { flexDirection: 'row', marginTop: 10, justifyContent: 'center', marginBottom: 14 },
  batsmanBox: { marginHorizontal: 6, padding: 10, borderRadius: 10, backgroundColor: '#F3F4F6', minWidth: 120, alignItems: 'center' },
  strikerBox: { backgroundColor: '#DCFCE7' },
  batsmanName: { fontWeight: '600', fontSize: 14, marginBottom: 4 },
  batsmanStat: { fontSize: 13, color: '#374151' },
  card: { marginBottom: 12 },
  cardInner: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  cardText: { fontSize: 14, marginTop: 4 },
  cardComment: { marginTop: 6, color: '#1F2937', fontSize: 13 },
  cardTime: { marginTop: 6, fontSize: 11, color: '#6B7280' },
  wicketCard: { borderLeftWidth: 5, backgroundColor: '#e69191ff' },
  boundaryCard: { borderLeftWidth: 5, backgroundColor: '#59d285ff' },
  statusCard: { backgroundColor: '#FEF3C7' },
});