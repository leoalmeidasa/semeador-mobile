// App.tsx - Exemplo de estrutura principal do app

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { theme } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <AuthProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

// src/screens/main/DashboardScreen.tsx - Exemplo de tela principal

import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Surface,
  Text,
  Chip,
  IconButton,
  ProgressBar,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { VerseCard } from '../../components/cards/VerseCard';
import { TitheCard } from '../../components/cards/TitheCard';
import { TransactionCard } from '../../components/cards/TransactionCard';
import { dashboardService } from '../../services/dashboard.service';

export const DashboardScreen = ({ navigation }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardService.getDashboard();
      setData(response.data);
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header com saldo */}
      <LinearGradient
        colors={['#4A148C', '#7B1FA2']}
        style={styles.header}
      >
        <Text style={styles.greeting}>Paz do Senhor!</Text>
        <Title style={styles.balance}>
          R$ {data?.balance?.toFixed(2) || '0.00'}
        </Title>
        <Text style={styles.balanceLabel}>Saldo Atual</Text>
      </LinearGradient>

      {/* Versículo do dia */}
      <VerseCard
        reference={data?.dailyVerse?.reference}
        text={data?.dailyVerse?.text}
        style={styles.verseCard}
      />

      {/* Card de Dízimos */}
      <TitheCard
        monthlyIncome={data?.monthlyIncome}
        titheGiven={data?.monthlyTithes}
        percentage={data?.tithePercentage}
        onPress={() => navigation.navigate('Tithes')}
      />

      {/* Lembretes */}
      {data?.reminders?.length > 0 && (
        <Card style={styles.card}>
          <Card.Title title="Lembretes Espirituais" />
          <Card.Content>
            {data.reminders.map((reminder, index) => (
              <View key={index} style={styles.reminder}>
                <Chip
                  icon={reminder.priority === 'high' ? 'alert' : 'information'}
                  style={styles.reminderChip}
                >
                  {reminder.message}
                </Chip>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Transações recentes */}
      <Card style={styles.card}>
        <Card.Title
          title="Transações Recentes"
          right={(props) => (
            <IconButton
              {...props}
              icon="plus"
              onPress={() => navigation.navigate('AddTransaction')}
            />
          )}
        />
        <Card.Content>
          {data?.recentTransactions?.map((transaction) => (
            <TransactionCard
              key={transaction.id}
              transaction={transaction}
              onPress={() => navigation.navigate('TransactionDetail', { id: transaction.id })}
            />
          ))}
        </Card.Content>
      </Card>

      {/* Metas financeiras */}
      {data?.goals?.length > 0 && (
        <Card style={styles.card}>
          <Card.Title title="Metas Financeiras" />
          <Card.Content>
            {data.goals.map((goal) => (
              <View key={goal.id} style={styles.goal}>
                <Text>{goal.title}</Text>
                <Text style={styles.goalAmount}>
                  R$ {goal.progress?.toFixed(2)} / R$ {goal.targetAmount?.toFixed(2)}
                </Text>
                <ProgressBar
                  progress={goal.progress / goal.targetAmount}
                  color="#4CAF50"
                  style={styles.progressBar}
                />
              </View>
            ))}
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 24,
    paddingTop: 48,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 16,
    opacity: 0.9,
  },
  balance: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: 8,
  },
  balanceLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.8,
    marginTop: 4,
  },
  verseCard: {
    margin: 16,
    marginTop: -20,
    elevation: 4,
  },
  card: {
    margin: 16,
    marginTop: 8,
  },
  reminder: {
    marginVertical: 4,
  },
  reminderChip: {
    marginVertical: 4,
  },
  goal: {
    marginVertical: 8,
  },
  goalAmount: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  progressBar: {
    marginTop: 8,
    height: 8,
    borderRadius: 4,
  },
});

// src/services/api.ts - Configuração da API

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token JWT
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para lidar com erros
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('authToken');
      // Redirecionar para login
    }
    return Promise.reject(error);
  }
);