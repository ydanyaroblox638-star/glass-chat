import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '@/lib/db';
import Chat from '@/models/Chat';
import Message from '@/models/Message';
import { Types } from 'mongoose';

interface ErrorResponse {
  error: string;
}

interface MessageData {
  id: string;
  sender: string;
  content: string;
  createdAt: Date;
  isEdited: boolean;
}

interface SuccessResponse {
  messages: MessageData[];
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<SuccessResponse | ErrorResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { chatId } = req.query;

  if (!chatId) {
    return res.status(400).json({ error: 'Chat ID is required' });
  }

  try {
    await dbConnect();

    const messages = await Message.find({ chat: chatId })
      .populate('sender', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      messages: messages.map((msg) => ({
        id: msg._id.toString(),
        sender: msg.sender,
        content: msg.content,
        createdAt: msg.createdAt,
        isEdited: msg.isEdited,
      })),
    });
  } catch (error) {
    console.error('Get messages error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
