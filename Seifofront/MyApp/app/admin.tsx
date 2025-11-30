import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppColors } from '@/constants/theme';
import { API_BASE_URL } from '@/constants/api';
import { getAllLoans, approveLoan, rejectLoan, Loan } from '@/services/loansApi';
import { getGameyas, createGameya, getGameyaMembers, Gameya, Membership } from '@/services/gameyaApi';

interface Member {
  name: string;
  email: string;
  contribution: number;
}

interface Gam3yaRequest {
  id: number;
  name: string;
  amount: number;
  members: Member[];
  duration: string;
  payoutDate: string;
  status: string;
  contribution_amount?: number;
  duration_months?: number;
  total_members?: number;
  next_payout_date?: string;
}

interface MicroloanRequest {
  id: number;
  applicantName: string;
  amount: number;
  repaymentPeriod: string;
  purpose: string;
  documents: {
    nationalId: string;
    proofOfSavings: string;
    nationalIdUrl?: string;
    proofOfSavingsUrl?: string;
  };
  appliedDate: string;
  status: string;
  user?: {
    id: number;
    username: string;
    email: string;
    name?: string;
    first_name?: string;
    last_name?: string;
  };
}

interface StartupRequest {
  id: number;
  businessName: string;
  founderName: string;
  amount: number;
  businessDescription: string;
  businessPlan: string;
  appliedDate: string;
  status: string;
}

export default function AdminPanel() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'microloan' | 'startup' | 'gam3ya'>('microloan');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [requests, setRequests] = useState<{
    gam3ya: Gam3yaRequest[];
    microloan: MicroloanRequest[];
    startup: StartupRequest[];
  }>({
    gam3ya: [],
    microloan: [
      {
        id: 1,
        applicantName: 'Mohamed Ali',
        amount: 5250,
        repaymentPeriod: '12 months',
        purpose: 'Starting a small business, home renovation and equipment purchase for my new restaurant venture.',
        documents: {
          nationalId: 'Uploaded',
          proofOfSavings: 'Uploaded',
        },
        appliedDate: '25 Nov 2025',
        status: 'pending',
      },
      {
        id: 2,
        applicantName: 'Fatma Ibrahim',
        amount: 7800,
        repaymentPeriod: '18 months',
        purpose: 'Equipment purchase for my tailoring business to expand production capacity.',
        documents: {
          nationalId: 'Uploaded',
          proofOfSavings: 'Uploaded',
        },
        appliedDate: '28 Nov 2025',
        status: 'pending',
      },
      {
        id: 3,
        applicantName: 'Ahmed Youssef',
        amount: 3500,
        repaymentPeriod: '6 months',
        purpose: 'Home renovation to repair roof damage and improve living conditions.',
        documents: {
          nationalId: 'Uploaded',
          proofOfSavings: 'Uploaded',
        },
        appliedDate: '29 Nov 2025',
        status: 'pending',
      },
    ],
    startup: [
      {
        id: 1,
        businessName: 'TechVenture Solutions',
        founderName: 'Khaled Youssef',
        amount: 50000,
        businessDescription: 'A technology company focused on developing mobile applications for local businesses to improve their digital presence and customer engagement.',
        businessPlan: 'Uploaded - TechVenture_BusinessPlan_2025.pdf',
        appliedDate: '20 Nov 2025',
        status: 'pending',
      },
      {
        id: 2,
        businessName: 'GreenEnergy Innovations',
        founderName: 'Nour Ahmed',
        amount: 75000,
        businessDescription: 'Renewable energy solutions provider specializing in solar panel installation for residential and commercial properties.',
        businessPlan: 'Uploaded - GreenEnergy_Plan_Nov2025.pdf',
        appliedDate: '22 Nov 2025',
        status: 'pending',
      },
      {
        id: 3,
        businessName: 'FreshMart Organics',
        founderName: 'Sara Hassan',
        amount: 35000,
        businessDescription: 'Organic food delivery service connecting local farmers with urban consumers, promoting healthy eating and supporting local agriculture.',
        businessPlan: 'Uploaded - FreshMart_Business_Strategy.pdf',
        appliedDate: '27 Nov 2025',
        status: 'pending',
      },
    ],
  });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState<Gam3yaRequest | null>(null);
  const [modalMembers, setModalMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [documentViewerUrl, setDocumentViewerUrl] = useState<string | null>(null);
  const [documentViewerTitle, setDocumentViewerTitle] = useState<string>('');
  const [newGam3ya, setNewGam3ya] = useState({
    name: '',
    amount: '',
    duration: '',
    payoutDate: '',
  });

  // Fetch loans from backend
  const fetchLoans = async () => {
    try {
      setRefreshing(true);
      const loans = await getAllLoans();
      
      // Map backend loans to frontend format
      const microloanRequests: MicroloanRequest[] = loans.map((loan: Loan) => {
        const userName = loan.user?.name || 
          (loan.user?.first_name && loan.user?.last_name 
            ? `${loan.user.first_name} ${loan.user.last_name}` 
            : loan.user?.username || 'Unknown User');
        
        // Format date
        const appliedDate = new Date(loan.created_at).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });

        return {
          id: loan.id,
          applicantName: userName,
          amount: parseFloat(loan.amount),
          repaymentPeriod: `${loan.repayment_period} months`,
          purpose: loan.purpose,
          documents: {
            nationalId: loan.national_id_document ? 'Uploaded' : 'Not uploaded',
            proofOfSavings: loan.proof_of_savings_document ? 'Uploaded' : 'Not uploaded',
            nationalIdUrl: loan.national_id_document 
              ? `${API_BASE_URL.replace('/api', '')}${loan.national_id_document}` 
              : undefined,
            proofOfSavingsUrl: loan.proof_of_savings_document 
              ? `${API_BASE_URL.replace('/api', '')}${loan.proof_of_savings_document}` 
              : undefined,
          },
          appliedDate: appliedDate,
          status: loan.status.toLowerCase(),
          user: loan.user,
        };
      });

      setRequests(prev => ({
        ...prev,
        microloan: microloanRequests,
      }));
    } catch (error: any) {
      console.error('Failed to fetch loans:', error);
      Alert.alert('Error', error.message || 'Failed to fetch loan applications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch Gameyas from backend
  const fetchGameyas = async () => {
    try {
      const response = await getGameyas();
      const gameyas = response.results || [];
      
      // Map backend Gameyas to frontend format
      const gam3yaRequests: Gam3yaRequest[] = gameyas
        .filter((g: Gameya) => g.status === 'ACTIVE')
        .map((gameya: Gameya) => {
          // Calculate total amount (contribution * duration)
          const totalAmount = parseFloat(gameya.contribution_amount) * gameya.duration_months;
          
          // Format next payout date
          let payoutDate = 'TBD';
          if (gameya.next_payout_date) {
            payoutDate = new Date(gameya.next_payout_date).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            });
          } else if (gameya.start_date) {
            // Calculate from start_date and current_round
            const startDate = new Date(gameya.start_date);
            const payoutDateObj = new Date(startDate);
            payoutDateObj.setMonth(payoutDateObj.getMonth() + (gameya.current_round - 1));
            payoutDate = payoutDateObj.toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            });
          }
          
          return {
            id: gameya.id,
            name: gameya.name,
            amount: totalAmount,
            members: [], // Will be loaded when viewing members
            duration: `${gameya.duration_months} months`,
            duration_months: gameya.duration_months,
            contribution_amount: parseFloat(gameya.contribution_amount),
            payoutDate: payoutDate,
            next_payout_date: gameya.next_payout_date,
            status: gameya.status.toLowerCase(),
            total_members: gameya.total_members,
          };
        });
      
      setRequests(prev => ({
        ...prev,
        gam3ya: gam3yaRequests,
      }));
    } catch (error: any) {
      console.error('Failed to fetch gameyas:', error);
      Alert.alert('Error', error.message || 'Failed to fetch Gameyas');
    }
  };

  useEffect(() => {
    fetchLoans();
    fetchGameyas();
  }, []);

  const handleAction = async (type: 'microloan' | 'startup' | 'gam3ya', id: number, action: string) => {
    if (type === 'microloan') {
      try {
        if (action === 'approved') {
          await approveLoan(id);
          Alert.alert('Success', 'Loan approved successfully');
        } else if (action === 'rejected') {
          await rejectLoan(id);
          Alert.alert('Success', 'Loan rejected');
        }
        // Refresh loans after action
        await fetchLoans();
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to process loan');
      }
    } else {
      // For other types, keep the old behavior
      setRequests((prev) => ({
        ...prev,
        [type]: prev[type].map((req: any) =>
          req.id === id ? { ...req, status: action } : req
        ),
      }));
    }
  };

  const handleCreateGam3ya = async () => {
    if (!newGam3ya.name || !newGam3ya.amount || !newGam3ya.duration) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    
    try {
      // Extract duration months from string (e.g., "10 Months" -> 10)
      const durationMonths = parseInt(newGam3ya.duration.replace(/\D/g, '')) || parseInt(newGam3ya.duration);
      const contributionAmount = parseFloat(newGam3ya.amount);
      
      if (isNaN(contributionAmount) || contributionAmount <= 0) {
        Alert.alert('Error', 'Please enter a valid contribution amount');
        return;
      }
      
      if (isNaN(durationMonths) || durationMonths <= 0) {
        Alert.alert('Error', 'Please enter a valid duration (e.g., "10 Months")');
        return;
      }
      
      await createGameya({
        name: newGam3ya.name,
        contribution_amount: contributionAmount,
        duration_months: durationMonths,
        max_members: undefined, // Optional
      });
      
      Alert.alert('Success', 'Gameya created successfully!');
      setNewGam3ya({ name: '', amount: '', duration: '', payoutDate: '' });
      setShowCreateForm(false);
      // Refresh the list
      await fetchGameyas();
    } catch (error: any) {
      console.error('Failed to create gameya:', error);
      Alert.alert('Error', error.message || 'Failed to create Gameya');
    }
  };

  const stats = {
    pending: requests.microloan.filter((r) => r.status === 'pending').length +
             requests.startup.filter((r) => r.status === 'pending').length,
    approved: requests.microloan.filter((r) => r.status === 'approved').length +
              requests.startup.filter((r) => r.status === 'approved').length,
    active: requests.gam3ya.filter((r) => r.status === 'active').length,
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#5AA7FF', '#5E8BF3', '#6A65F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            onPress={() => {
              router.dismissAll();
              router.replace('/signin');
            }} 
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={28} color="white" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <View style={styles.iconCircle}>
              <Ionicons name="people" size={24} color={AppColors.primary} />
            </View>
            <Text style={styles.headerTitle}>Admin Panel</Text>
          </View>
          <TouchableOpacity 
            onPress={() => {
              fetchLoans();
              fetchGameyas();
            }}
            style={styles.refreshButton}
          >
            <Ionicons name="refresh" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.mainContent}>
          <Text style={styles.dashboardTitle}>Dashboard Overview</Text>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, styles.statCardYellow]}>
              <Ionicons name="time-outline" size={32} color="#F59E0B" />
              <Text style={styles.statNumber}>{stats.pending}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={[styles.statCard, styles.statCardGreen]}>
              <Ionicons name="checkmark-circle" size={32} color="#10B981" />
              <Text style={styles.statNumber}>{stats.approved}</Text>
              <Text style={styles.statLabel}>Approved</Text>
            </View>
            <View style={[styles.statCard, styles.statCardBlue]}>
              <Ionicons name="people" size={32} color={AppColors.primary} />
              <Text style={styles.statNumber}>{stats.active}</Text>
              <Text style={styles.statLabel}>Active Gam3ya</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActionsContainer}>
            <Text style={styles.sectionLabel}>Management</Text>
            <View style={styles.tabButtons}>
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'microloan' && styles.tabButtonActive]}
                onPress={() => setActiveTab('microloan')}
              >
                <Ionicons
                  name="document-text"
                  size={32}
                  color={activeTab === 'microloan' ? 'white' : AppColors.gray}
                />
                <Text
                  style={[
                    styles.tabButtonText,
                    activeTab === 'microloan' && styles.tabButtonTextActive,
                  ]}
                >
                  Microloan
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'startup' && styles.tabButtonActive]}
                onPress={() => setActiveTab('startup')}
              >
                <Ionicons
                  name="briefcase"
                  size={32}
                  color={activeTab === 'startup' ? 'white' : AppColors.gray}
                />
                <Text
                  style={[
                    styles.tabButtonText,
                    activeTab === 'startup' && styles.tabButtonTextActive,
                  ]}
                >
                  Startup
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'gam3ya' && styles.tabButtonActive]}
                onPress={() => setActiveTab('gam3ya')}
              >
                <Ionicons
                  name="people"
                  size={32}
                  color={activeTab === 'gam3ya' ? 'white' : AppColors.gray}
                />
                <Text
                  style={[
                    styles.tabButtonText,
                    activeTab === 'gam3ya' && styles.tabButtonTextActive,
                  ]}
                >
                  Gam3ya
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Create Gam3ya Button */}
          {activeTab === 'gam3ya' && (
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => setShowCreateForm(!showCreateForm)}
            >
              <Text style={styles.createButtonText}>
                {showCreateForm ? 'Cancel' : '+ Create New Gam3ya'}
              </Text>
            </TouchableOpacity>
          )}

          {/* Create Gam3ya Form */}
          {showCreateForm && (
            <View style={styles.createForm}>
              <Text style={styles.createFormTitle}>Create New Gam3ya</Text>
              <TextInput
                style={styles.input}
                placeholder="Gam3ya Name"
                value={newGam3ya.name}
                onChangeText={(text) => setNewGam3ya({ ...newGam3ya, name: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Monthly Contribution Amount (LE)"
                value={newGam3ya.amount}
                onChangeText={(text) => setNewGam3ya({ ...newGam3ya, amount: text })}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.input}
                placeholder="Duration (e.g., 10 Months)"
                value={newGam3ya.duration}
                onChangeText={(text) => setNewGam3ya({ ...newGam3ya, duration: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Next Payout Date (e.g., 20 December 2025)"
                value={newGam3ya.payoutDate}
                onChangeText={(text) => setNewGam3ya({ ...newGam3ya, payoutDate: text })}
              />
              <TouchableOpacity style={styles.submitButton} onPress={handleCreateGam3ya}>
                <Text style={styles.submitButtonText}>Create Gam3ya</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Requests List */}
          <View style={styles.requestsContainer}>
            <Text style={styles.sectionLabel}>
              {activeTab === 'gam3ya'
                ? 'Active Gam3ya Groups'
                : activeTab === 'microloan'
                  ? 'Microloan Applications'
                  : 'Startup Grant Requests'}
            </Text>

            {/* Microloan Requests */}
            {activeTab === 'microloan' && loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={AppColors.primary} />
                <Text style={styles.loadingText}>Loading loan applications...</Text>
              </View>
            ) : activeTab === 'microloan' && requests.microloan.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="document-outline" size={48} color={AppColors.gray} />
                <Text style={styles.emptyText}>No loan applications found</Text>
              </View>
            ) : (
              activeTab === 'microloan' &&
              requests.microloan.map((req) => (
                <View key={req.id} style={styles.requestCard}>
                  <View style={styles.requestHeader}>
                    <View>
                      <Text style={styles.requestName}>{req.applicantName}</Text>
                      <Text style={styles.requestAmount}>LE {req.amount.toLocaleString()}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        req.status === 'pending' && styles.statusBadgePending,
                        req.status === 'approved' && styles.statusBadgeApproved,
                        req.status === 'rejected' && styles.statusBadgeRejected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          req.status === 'pending' && styles.statusTextPending,
                          req.status === 'approved' && styles.statusTextApproved,
                          req.status === 'rejected' && styles.statusTextRejected,
                        ]}
                      >
                        {req.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.requestMeta}>
                    Repayment: {req.repaymentPeriod} • Applied: {req.appliedDate}
                  </Text>
                  <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Purpose of Loan:</Text>
                    <Text style={styles.infoText}>{req.purpose}</Text>
                  </View>
                  <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Documentation:</Text>
                    <View style={styles.documentTags}>
                      <TouchableOpacity
                        style={[
                          styles.documentTag,
                          req.documents.nationalIdUrl && styles.documentTagClickable,
                        ]}
                        onPress={() => {
                          if (req.documents.nationalIdUrl) {
                            setDocumentViewerTitle('National ID Document');
                            setDocumentViewerUrl(req.documents.nationalIdUrl);
                          } else {
                            Alert.alert('No Document', 'National ID document is not available');
                          }
                        }}
                        disabled={!req.documents.nationalIdUrl}
                      >
                        <Text style={styles.documentTagText}>
                          📄 National ID: {req.documents.nationalId}
                        </Text>
                        {req.documents.nationalIdUrl && (
                          <Ionicons name="open-outline" size={16} color="#3B82F6" style={{ marginLeft: 4 }} />
                        )}
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.documentTag,
                          req.documents.proofOfSavingsUrl && styles.documentTagClickable,
                        ]}
                        onPress={() => {
                          if (req.documents.proofOfSavingsUrl) {
                            setDocumentViewerTitle('Proof of Savings Document');
                            setDocumentViewerUrl(req.documents.proofOfSavingsUrl);
                          } else {
                            Alert.alert('No Document', 'Proof of Savings document is not available');
                          }
                        }}
                        disabled={!req.documents.proofOfSavingsUrl}
                      >
                        <Text style={styles.documentTagText}>
                          💰 Savings: {req.documents.proofOfSavings}
                        </Text>
                        {req.documents.proofOfSavingsUrl && (
                          <Ionicons name="open-outline" size={16} color="#3B82F6" style={{ marginLeft: 4 }} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                  {req.status === 'pending' && (
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.approveButton]}
                        onPress={() => handleAction('microloan', req.id, 'approved')}
                      >
                        <Text style={styles.actionButtonText}>Approve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.rejectButton]}
                        onPress={() => handleAction('microloan', req.id, 'rejected')}
                      >
                        <Text style={styles.actionButtonText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))
            )}

            {/* Startup Requests */}
            {activeTab === 'startup' &&
              requests.startup.map((req) => (
                <View key={req.id} style={styles.requestCard}>
                  <View style={styles.requestHeader}>
                    <View>
                      <Text style={styles.requestName}>{req.businessName}</Text>
                      <Text style={styles.requestSubtext}>Founder: {req.founderName}</Text>
                      <Text style={styles.requestAmount}>LE {req.amount.toLocaleString()}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        req.status === 'pending' && styles.statusBadgePending,
                        req.status === 'approved' && styles.statusBadgeApproved,
                        req.status === 'rejected' && styles.statusBadgeRejected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          req.status === 'pending' && styles.statusTextPending,
                          req.status === 'approved' && styles.statusTextApproved,
                          req.status === 'rejected' && styles.statusTextRejected,
                        ]}
                      >
                        {req.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.requestMeta}>Applied: {req.appliedDate}</Text>
                  <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Business Description:</Text>
                    <Text style={styles.infoText}>{req.businessDescription}</Text>
                  </View>
                  <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Business Plan:</Text>
                    <Text style={styles.businessPlanText}>📋 {req.businessPlan}</Text>
                  </View>
                  {req.status === 'pending' && (
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.approveButton]}
                        onPress={() => handleAction('startup', req.id, 'approved')}
                      >
                        <Text style={styles.actionButtonText}>Approve Grant</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.rejectButton]}
                        onPress={() => handleAction('startup', req.id, 'rejected')}
                      >
                        <Text style={styles.actionButtonText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}

            {/* Gam3ya Groups */}
            {activeTab === 'gam3ya' &&
              requests.gam3ya.map((req) => (
                <View key={req.id} style={styles.requestCard}>
                  <View style={styles.requestHeader}>
                    <View>
                      <Text style={styles.requestName}>{req.name}</Text>
                      <Text style={styles.requestAmount}>LE {req.amount.toLocaleString()}</Text>
                    </View>
                    <View style={[styles.statusBadge, styles.statusBadgeActive]}>
                      <Text style={[styles.statusText, styles.statusTextActive]}>
                        {req.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.requestMeta}>
                    {req.total_members || 0} Members • {req.duration}
                  </Text>
                  <View style={styles.infoBox}>
                    <Text style={styles.infoText}>
                      <Text style={styles.infoLabel}>Next Payout:</Text> {req.payoutDate}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.viewMembersButton}
                    onPress={async () => {
                      setShowMembersModal(req);
                      // Fetch members when opening modal
                      setLoadingMembers(true);
                      try {
                        const members = await getGameyaMembers(req.id);
                        const memberList: Member[] = members.map((m: Membership) => ({
                          name: m.user_name || m.user_username,
                          email: m.user_email,
                          contribution: req.contribution_amount || 0,
                        }));
                        setModalMembers(memberList);
                      } catch (error: any) {
                        console.error('Failed to fetch members:', error);
                        Alert.alert('Error', error.message || 'Failed to load members');
                        setModalMembers([]);
                      } finally {
                        setLoadingMembers(false);
                      }
                    }}
                  >
                    <Ionicons name="eye" size={20} color="white" />
                    <Text style={styles.viewMembersButtonText}>View Members</Text>
                  </TouchableOpacity>
                </View>
              ))}
          </View>
        </View>
      </ScrollView>

      {/* Document Viewer Modal */}
      <Modal
        visible={documentViewerUrl !== null}
        transparent={false}
        animationType="slide"
        onRequestClose={() => {
          setDocumentViewerUrl(null);
          setDocumentViewerTitle('');
        }}
      >
        <View style={styles.documentViewerContainer}>
          <View style={styles.documentViewerHeader}>
            <Text style={styles.documentViewerTitle}>{documentViewerTitle}</Text>
            <TouchableOpacity
              onPress={() => {
                setDocumentViewerUrl(null);
                setDocumentViewerTitle('');
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={28} color={AppColors.gray} />
            </TouchableOpacity>
          </View>
          {documentViewerUrl && (
            <ScrollView style={styles.documentViewerContent}>
              <Text style={styles.documentViewerUrlLabel}>Document URL:</Text>
              <Text style={styles.documentViewerUrlText} selectable>
                {documentViewerUrl}
              </Text>
              <TouchableOpacity
                style={styles.openInBrowserButton}
                onPress={async () => {
                  try {
                    const canOpen = await Linking.canOpenURL(documentViewerUrl);
                    if (canOpen) {
                      await Linking.openURL(documentViewerUrl);
                    } else {
                      Alert.alert('Error', 'Cannot open this URL');
                    }
                  } catch (error) {
                    Alert.alert('Error', 'Failed to open document');
                  }
                }}
              >
                <Ionicons name="open-outline" size={20} color="white" />
                <Text style={styles.openInBrowserButtonText}>Open in Browser</Text>
              </TouchableOpacity>
              {Platform.OS === 'web' && (
                <View style={styles.webViewContainer}>
                  <iframe
                    src={documentViewerUrl}
                    style={{ width: '100%', height: '600px', border: 'none' }}
                    title={documentViewerTitle}
                  />
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Members Modal */}
      <Modal
        visible={showMembersModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowMembersModal(null);
          setModalMembers([]);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {showMembersModal?.name || 'Gam3ya Members'}
              </Text>
              <TouchableOpacity onPress={() => {
                setShowMembersModal(null);
                setModalMembers([]);
              }}>
                <Ionicons name="close" size={28} color={AppColors.gray} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.modalInfo}>
                <Text style={styles.modalInfoText}>
                  <Text style={styles.modalInfoLabel}>Total Amount:</Text> LE{' '}
                  {showMembersModal?.amount.toLocaleString()}
                </Text>
                <Text style={styles.modalInfoText}>
                  <Text style={styles.modalInfoLabel}>Duration:</Text> {showMembersModal?.duration}
                </Text>
                <Text style={styles.modalInfoText}>
                  <Text style={styles.modalInfoLabel}>Next Payout:</Text>{' '}
                  {showMembersModal?.payoutDate}
                </Text>
              </View>
              <Text style={styles.membersTitle}>
                Members ({modalMembers.length || showMembersModal?.total_members || 0})
              </Text>
              {loadingMembers ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={AppColors.primary} />
                  <Text style={styles.loadingText}>Loading members...</Text>
                </View>
              ) : modalMembers.length > 0 ? (
                modalMembers.map((member, index) => (
                  <View key={index} style={styles.memberCard}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    <Text style={styles.memberEmail}>{member.email}</Text>
                    <Text style={styles.memberContribution}>
                      Contribution: LE {member.contribution.toLocaleString()}/month
                    </Text>
                  </View>
                ))
              ) : (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No members yet</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    justifyContent: 'center',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  adminBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.primary,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  mainContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    minHeight: '100%',
  },
  dashboardTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.primary,
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statCardYellow: {
    backgroundColor: '#FEF3C7',
  },
  statCardGreen: {
    backgroundColor: '#D1FAE5',
  },
  statCardBlue: {
    backgroundColor: '#DBEAFE',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.grayDark,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: AppColors.gray,
    marginTop: 4,
  },
  quickActionsContainer: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.gray,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tabButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  tabButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: AppColors.primary,
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.gray,
    marginTop: 8,
  },
  tabButtonTextActive: {
    color: 'white',
  },
  createButton: {
    backgroundColor: AppColors.success,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  createForm: {
    backgroundColor: '#DBEAFE',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  createFormTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.grayDark,
    marginBottom: 12,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: AppColors.grayLight,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  requestsContainer: {
    marginTop: 8,
  },
  requestCard: {
    backgroundColor: '#DBEAFE',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  requestName: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.grayDark,
  },
  requestSubtext: {
    fontSize: 14,
    color: AppColors.gray,
    marginTop: 4,
  },
  requestAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.primary,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusBadgePending: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeApproved: {
    backgroundColor: '#D1FAE5',
  },
  statusBadgeRejected: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeActive: {
    backgroundColor: '#D1FAE5',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusTextPending: {
    color: '#92400E',
  },
  statusTextApproved: {
    color: '#065F46',
  },
  statusTextRejected: {
    color: '#991B1B',
  },
  statusTextActive: {
    color: '#065F46',
  },
  requestMeta: {
    fontSize: 12,
    color: AppColors.gray,
    marginBottom: 12,
  },
  infoBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.gray,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: AppColors.grayDark,
    lineHeight: 18,
  },
  documentTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  documentTag: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentTagClickable: {
    backgroundColor: '#BFDBFE',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  documentTagText: {
    fontSize: 12,
    color: AppColors.primary,
  },
  businessPlanText: {
    fontSize: 12,
    color: AppColors.primary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: AppColors.success,
  },
  rejectButton: {
    backgroundColor: AppColors.error,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  viewMembersButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  viewMembersButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.grayDark,
  },
  modalScrollView: {
    maxHeight: 400,
  },
  modalInfo: {
    marginBottom: 16,
  },
  modalInfoText: {
    fontSize: 14,
    color: AppColors.gray,
    marginBottom: 8,
  },
  modalInfoLabel: {
    fontWeight: '700',
  },
  membersTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.grayDark,
    marginBottom: 12,
  },
  memberCard: {
    backgroundColor: '#DBEAFE',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.grayDark,
    marginBottom: 4,
  },
  memberEmail: {
    fontSize: 12,
    color: AppColors.gray,
    marginBottom: 8,
  },
  memberContribution: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.primary,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: AppColors.gray,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: AppColors.gray,
  },
  // Document Viewer Styles
  documentViewerContainer: {
    flex: 1,
    backgroundColor: 'white',
    paddingTop: 60,
  },
  documentViewerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  documentViewerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.grayDark,
  },
  documentViewerContent: {
    flex: 1,
    padding: 20,
  },
  documentViewerUrlLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.gray,
    marginBottom: 8,
  },
  documentViewerUrlText: {
    fontSize: 12,
    color: AppColors.grayDark,
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  openInBrowserButton: {
    backgroundColor: AppColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
    gap: 8,
  },
  openInBrowserButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  webViewContainer: {
    width: '100%',
    height: 600,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    overflow: 'hidden',
  },
});

