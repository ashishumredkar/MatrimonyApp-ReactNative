import React, { useCallback, useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { useTheme } from '@theme/index';
import { useTypedTranslation } from '@utils/i18n';
import { Avatar } from '@components/ui';
import { useChatDraftStore } from '@store/chatDraftStore';
import { useChatSocket } from '@hooks/useChatSocket';
import { testIds } from '@constants/testIds';
import type { ChatMessage } from '@hooks/useChatSocket';
import type { MessageStackScreenProps } from '@navigation/types';

type Props = MessageStackScreenProps<'ChatRoom'>;

// ─── Connection status pill ───────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  connected: '#22c55e',
  connecting: '#f59e0b',
  disconnected: '#ef4444',
  idle: '#6b7280',
};

export default function ChatRoomScreen({ route }: Props): React.JSX.Element {
  const { matchId, recipientName, recipientPhoto } = route.params;
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('messaging');

  const { messages, sendMessage, status } = useChatSocket(matchId);

  const draft = useChatDraftStore((s) => s.drafts[matchId] ?? '');
  const setDraft = useChatDraftStore((s) => s.setDraft);
  const clearDraft = useChatDraftStore((s) => s.clearDraft);

  const listRef = useRef<FlashList<ChatMessage>>(null);

  // Scroll to bottom whenever the message list grows.
  useEffect(() => {
    if (messages.length > 0) {
      const t = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
      return () => { clearTimeout(t); };
    }
    return undefined;
  }, [messages.length]);

  const send = useCallback(() => {
    if (draft.trim().length === 0) return;
    sendMessage(draft.trim());
    clearDraft(matchId);
  }, [draft, sendMessage, clearDraft, matchId]);

  const statusDotColor = STATUS_COLORS[status] ?? STATUS_COLORS.idle!;
  const isConnected = status === 'connected';

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
            padding: spacing.base,
          },
        ]}
      >
        <Avatar uri={recipientPhoto} name={recipientName} size="sm" />
        <View style={{ flex: 1, marginLeft: spacing.sm }}>
          <Text style={[textStyles['headingMd'] as object, { color: colors.textPrimary }]}>
            {recipientName}
          </Text>
          {/* WS status indicator — only visible when not connected */}
          {!isConnected && (
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: statusDotColor }]} />
              <Text style={[textStyles['caption'] as object, { color: colors.textTertiary }]}>
                {status === 'connecting' ? t('chat.connecting') : t('chat.offline')}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* ── Message list ────────────────────────────────────────────────── */}
      <FlashList
        ref={listRef}
        data={messages}
        estimatedItemSize={50}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ paddingHorizontal: spacing.base, paddingTop: spacing.base }}
        renderItem={({ item }: { item: ChatMessage }) => (
          <View
            style={[
              styles.bubble,
              item.sentByMe ? styles.mine : styles.theirs,
              {
                backgroundColor: item.sentByMe ? colors.primary : colors.surface,
                borderRadius: radii.lg,
                marginBottom: spacing.sm,
                padding: spacing.md,
              },
            ]}
            testID={testIds.messages.chatMessage(item.id)}
          >
            <Text
              style={[
                textStyles['bodyMd'] as object,
                { color: item.sentByMe ? '#fff' : colors.textPrimary },
              ]}
            >
              {item.text}
            </Text>
          </View>
        )}
      />

      {/* ── Input row ───────────────────────────────────────────────────── */}
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            padding: spacing.sm,
          },
        ]}
      >
        <TextInput
          value={draft}
          onChangeText={(v) => { setDraft(matchId, v); }}
          placeholder={t('chat.inputPlaceholder')}
          placeholderTextColor={colors.textTertiary}
          testID={testIds.messages.chatInput}
          style={[
            textStyles['bodyMd'] as object,
            {
              flex: 1,
              color: colors.textPrimary,
              backgroundColor: colors.inputBackground,
              borderRadius: radii.full,
              paddingHorizontal: spacing.base,
              paddingVertical: spacing.sm,
              maxHeight: 120,
            },
          ]}
          multiline
          returnKeyType="send"
          onSubmitEditing={send}
        />
        <Pressable
          onPress={send}
          testID={testIds.messages.chatSend}
          style={[styles.sendBtn, { backgroundColor: colors.primary, borderRadius: radii.full }]}
        >
          <Text style={{ color: '#fff', fontSize: 18 }}>{'↑'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 4 },
  bubble: { maxWidth: '80%' },
  mine: { alignSelf: 'flex-end' },
  theirs: { alignSelf: 'flex-start' },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  sendBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
});
