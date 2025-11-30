import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { runConnectionTests, testBackendConnection, testAPIEndpoints, testAuthFlow } from '@/services/connectionTest';
import { API_BASE_URL } from '@/constants/api';

export default function TestConnectionScreen() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const runTests = async () => {
    setLoading(true);
    setResults(null);
    
    try {
      const testResults = await runConnectionTests();
      setResults(testResults);
    } catch (error: any) {
      setResults({
        error: error.message,
        summary: '❌ Test failed with error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runTests();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Backend Connection Test</Text>
        <Text style={styles.subtitle}>API Base URL: {API_BASE_URL}</Text>
      </View>

      <ScrollView style={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Testing connection...</Text>
          </View>
        ) : results ? (
          <View style={styles.resultsContainer}>
            {/* Backend Test */}
            <View style={styles.testSection}>
              <Text style={styles.sectionTitle}>1. Backend Server</Text>
              <Text style={[
                styles.resultText,
                results.backend?.success ? styles.success : styles.error
              ]}>
                {results.backend?.message || 'Not tested'}
              </Text>
              {results.backend?.details && (
                <Text style={styles.detailsText}>
                  Status: {results.backend.details.status || 'N/A'}
                </Text>
              )}
            </View>

            {/* Endpoints Test */}
            <View style={styles.testSection}>
              <Text style={styles.sectionTitle}>2. API Endpoints</Text>
              <Text style={[
                styles.resultText,
                results.endpoints?.success ? styles.success : styles.error
              ]}>
                {results.endpoints?.message || 'Not tested'}
              </Text>
              {results.endpoints?.endpoints && (
                <View style={styles.endpointsList}>
                  {Object.entries(results.endpoints.endpoints).map(([name, data]: [string, any]) => (
                    <View key={name} style={styles.endpointItem}>
                      <Text style={styles.endpointName}>{name}:</Text>
                      <Text style={[
                        styles.endpointStatus,
                        data.accessible ? styles.success : styles.error
                      ]}>
                        {data.accessible ? '✅ Accessible' : '❌ Not accessible'}
                      </Text>
                      {data.status && (
                        <Text style={styles.endpointDetails}>Status: {data.status}</Text>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Auth Test */}
            <View style={styles.testSection}>
              <Text style={styles.sectionTitle}>3. Authentication Flow</Text>
              <Text style={[
                styles.resultText,
                results.auth?.success ? styles.success : styles.error
              ]}>
                {results.auth?.message || 'Not tested'}
              </Text>
              {results.auth?.details && (
                <Text style={styles.detailsText}>
                  {JSON.stringify(results.auth.details, null, 2)}
                </Text>
              )}
            </View>

            {/* Summary */}
            <View style={styles.summarySection}>
              <Text style={styles.summaryTitle}>Summary</Text>
              <Text style={styles.summaryText}>{results.summary}</Text>
            </View>

            {/* Error Details */}
            {results.error && (
              <View style={styles.errorSection}>
                <Text style={styles.errorTitle}>Error Details:</Text>
                <Text style={styles.errorText}>{results.error}</Text>
              </View>
            )}
          </View>
        ) : null}

        <TouchableOpacity style={styles.button} onPress={runTests}>
          <Text style={styles.buttonText}>Run Tests Again</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  resultsContainer: {
    marginBottom: 20,
  },
  testSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  resultText: {
    fontSize: 14,
    marginBottom: 8,
  },
  success: {
    color: '#10B981',
  },
  error: {
    color: '#EF4444',
  },
  detailsText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    fontFamily: 'monospace',
  },
  endpointsList: {
    marginTop: 12,
  },
  endpointItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  endpointName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  endpointStatus: {
    fontSize: 12,
    marginBottom: 4,
  },
  endpointDetails: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  summarySection: {
    backgroundColor: '#EBF5FF',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 14,
    color: '#1F2937',
  },
  errorSection: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#991B1B',
    fontFamily: 'monospace',
  },
  button: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

