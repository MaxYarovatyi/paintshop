import { INQUIRY_TOPIC_LABELS } from "../brand";

/** Topics of the general inquiry form and the inquiry_type each one is stored as. */
export const INQUIRY_TOPICS = [
  { value: "commission", type: "commission" },
  { value: "objects", type: "general" },
  { value: "music-covers", type: "general" },
  { value: "other", type: "general" },
] as const;

export type InquiryTopic = (typeof INQUIRY_TOPICS)[number]["value"];

export const TOPIC_VALUES = INQUIRY_TOPICS.map((t) => t.value) as [InquiryTopic, ...InquiryTopic[]];

export function topicLabel(topic: InquiryTopic): string {
  return INQUIRY_TOPIC_LABELS[topic];
}

export function topicType(topic: InquiryTopic): "commission" | "general" {
  return INQUIRY_TOPICS.find((t) => t.value === topic)?.type ?? "general";
}

/** There is no topic column; the topic is stored as the first line of the message. */
export const TOPIC_PREFIX = "Topic: ";

export function composeTopicMessage(topic: InquiryTopic, message: string): string {
  return `${TOPIC_PREFIX}${topicLabel(topic)}\n\n${message}`;
}

/** Splits a stored general message back into its topic label and the visitor's text. */
export function splitTopicMessage(message: string | null): { topic: string | null; body: string | null } {
  if (!message?.startsWith(TOPIC_PREFIX)) return { topic: null, body: message };
  const end = message.indexOf("\n");
  const topic = (end === -1 ? message : message.slice(0, end)).slice(TOPIC_PREFIX.length).trim();
  const body = end === -1 ? "" : message.slice(end).trim();
  return { topic: topic || null, body: body || null };
}
