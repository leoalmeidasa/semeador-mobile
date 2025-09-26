import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/v1';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [dailyVerse, setDailyVerse] = useState(null);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    type: 'expense',
    istithe: false,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      // Simular dados do dashboard
      setBalance(1250.00);
      setTransactions([
        { id: 1, title: 'Dízimo', amount: 150, type: 'expense', date: '2025-09-26', istithe: true },
        { id: 2, title: 'Salário', amount: 1500, type: 'income', date: '2025-09-25' },
        { id: 3, title: 'Mercado', amount: 250, type: 'expense', date: '2025-09-24' },
      ]);
      setDailyVerse({
        reference: 'Malaquias 3:10',
        text: 'Trazei todos os dízimos à casa do tesouro...',
      });
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os dados');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransaction = () => {
    if (!formData.title || !formData.amount) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    const newTransaction = {
      id: transactions.length + 1,
      title: formData.title,
      amount: parseFloat(formData.amount),
      type: formData.type,
      date: new Date().toISOString().split('T')[0],
      istithe: formData.istithe,
    };

    setTransactions([newTransaction, ...transactions]);

    // Atualizar saldo
    if (formData.type === 'income') {
      setBalance(balance + parseFloat(formData.amount));
    } else {
      setBalance(balance - parseFloat(formData.amount));
    }

    // Limpar form
    setFormData({ title: '', amount: '', type: 'expense', istithe: false });
    setShowAddTransaction(false);
    Alert.alert('Sucesso', 'Transação adicionada!');
  };

  const calculateTithePercentage = () => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const tithes = transactions
      .filter(t => t.istithe)
      .reduce((sum, t) => sum + t.amount, 0);

    if (income === 0) return 0;
    return ((tithes / income) * 100).toFixed(1);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A148C" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={['#4A148C', '#7B1FA2']}
          style={styles.header}
        >
          <Text style={styles.greeting}>Paz do Senhor! 🙏</Text>
          <Text style={styles.balance}>R$ {balance.toFixed(2)}</Text>
          <Text style={styles.balanceLabel}>Saldo Atual</Text>
        </LinearGradient>

        {/* Versículo do Dia */}
        {dailyVerse && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📖 Versículo do Dia</Text>
            <Text style={styles.verseReference}>{dailyVerse.reference}</Text>
            <Text style={styles.verseText}>{dailyVerse.text}</Text>
          </View>
        )}

        {/* Card de Dízimos */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💰 Dízimos e Ofertas</Text>
          <View style={styles.titheInfo}>
            <Text style={styles.titheLabel}>Porcentagem este mês:</Text>
            <Text style={styles.titheValue}>{calculateTithePercentage()}%</Text>
          </View>
          <Text style={styles.titheMessage}>
            {calculateTithePercentage() >= 10
              ? '✅ Parabéns! Você está sendo fiel nos dízimos!'
              : '⚠️ Lembre-se de honrar ao Senhor com suas primícias'}
          </Text>
        </View>

        {/* Adicionar Transação */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddTransaction(!showAddTransaction)}
        >
          <Text style={styles.addButtonText}>+ Nova Transação</Text>
        </TouchableOpacity>

        {/* Formulário de Transação */}
        {showAddTransaction && (
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Título"
              value={formData.title}
              onChangeText={(text) => setFormData({...formData, title: text})}
            />
            <TextInput
              style={styles.input}
              placeholder="Valor"
              keyboardType="numeric"
              value={formData.amount}
              onChangeText={(text) => setFormData({...formData, amount: text})}
            />
            <View style={styles.typeButtons}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  formData.type === 'income' && styles.typeButtonActive
                ]}
                onPress={() => setFormData({...formData, type: 'income'})}
              >
                <Text style={styles.typeButtonText}>Receita</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  formData.type === 'expense' && styles.typeButtonActive
                ]}
                onPress={() => setFormData({...formData, type: 'expense'})}
              >
                <Text style={styles.typeButtonText}>Despesa</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.titheCheckbox}
              onPress={() => setFormData({...formData, istithe: !formData.istithe})}
            >
              <Text style={styles.checkboxText}>
                {formData.istithe ? '☑️' : '☐'} É dízimo ou oferta?
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleAddTransaction}
            >
              <Text style={styles.submitButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Transações Recentes */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Transações Recentes</Text>
          {transactions.map((transaction) => (
            <View key={transaction.id} style={styles.transaction}>
              <View style={styles.transactionLeft}>
                <Text style={styles.transactionTitle}>
                  {transaction.istithe ? '🙏 ' : ''}
                  {transaction.title}
                </Text>
                <Text style={styles.transactionDate}>{transaction.date}</Text>
              </View>
              <Text style={[
                styles.transactionAmount,
                transaction.type === 'income' ? styles.income : styles.expense
              ]}>
                {transaction.type === 'income' ? '+' : '-'}
                R$ {transaction.amount.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  card: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  verseReference: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A148C',
    marginBottom: 4,
  },
  verseText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
    lineHeight: 20,
  },
  titheInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  titheLabel: {
    fontSize: 14,
    color: '#666',
  },
  titheValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  titheMessage: {
    fontSize: 13,
    color: '#666',
    marginTop: 8,
  },
  addButton: {
    backgroundColor: '#4A148C',
    margin: 16,
    marginBottom: 0,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  form: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#4A148C',
    borderColor: '#4A148C',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  titheCheckbox: {
    padding: 12,
    marginBottom: 12,
  },
  checkboxText: {
    fontSize: 16,
    color: '#333',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  transaction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  transactionLeft: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  income: {
    color: '#4CAF50',
  },
  expense: {
    color: '#F44336',
  },
});