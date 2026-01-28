import { Router } from 'express'
import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { User } from '../models/User.js'
import { requireAuth } from '../middleware/auth.js'

export const authRouter = Router()

function signToken(userId: string): string {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not set')
  }

  return jwt.sign({}, secret, { subject: userId, expiresIn: '7d' })
}

authRouter.post('/register', async (req: Request, res: Response) => {
  const name = String(req.body?.name ?? '').trim()
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')

  if (!name || !email || !password) {
    res.status(400).json({ error: 'Missing fields' })
    return
  }

  const existing = await User.findOne({ email })
  if (existing) {
    res.status(409).json({ error: 'Email already in use' })
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.create({ name, email, passwordHash })

  const token = signToken(String(user._id))
  res.json({ token, user: { id: String(user._id), name: user.name, email: user.email } })
})

authRouter.post('/login', async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')

  if (!email || !password) {
    res.status(400).json({ error: 'Missing fields' })
    return
  }

  const user = await User.findOne({ email })
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials' })
    return
  }

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) {
    res.status(401).json({ error: 'Invalid credentials' })
    return
  }

  const token = signToken(String(user._id))
  res.json({ token, user: { id: String(user._id), name: user.name, email: user.email } })
})

authRouter.get('/me', requireAuth, async (req: Request, res: Response) => {
  const user = await User.findById(req.userId)
  if (!user) {
    res.status(404).json({ error: 'Not found' })
    return
  }

  res.json({ user: { id: String(user._id), name: user.name, email: user.email } })
})
