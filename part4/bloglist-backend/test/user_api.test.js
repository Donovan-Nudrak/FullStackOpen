const { test, describe, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)

describe('when there is initially one user in db', () => {
  beforeEach(async () => {
    await User.deleteMany({})
    const passwordHash = await bcrypt.hash('sekret', 10)
    const user = new User({ username: 'root', passwordHash })
    await user.save()
  })

  test('creation succeeds with a fresh username', async () => {
    const usersAtStart = await User.find({})
    const newUser = { username: 'mluukkai', name: 'Matti Luukkainen', password: 'salainen' }

    await api.post('/api/users').send(newUser).expect(201).expect('Content-Type', /application\/json/)

    const usersAtEnd = await User.find({})
    assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)
  })

  test('creation fails if username already taken', async () => {
    const newUser = { username: 'root', name: 'Superuser', password: 'salainen' }
    const result = await api.post('/api/users').send(newUser).expect(400)
    assert.strictEqual(result.body.error, 'username must be unique')
  })

  test('creation fails if password is shorter than 3 characters', async () => {
    const newUser = { username: 'newuser', name: 'New User', password: 'ab' }
    const result = await api.post('/api/users').send(newUser).expect(400)
    assert.match(result.body.error, /at least 3 characters/)
  })

  test('creation fails if username is shorter than 3 characters', async () => {
    const newUser = { username: 'ab', name: 'New User', password: 'salainen' }
    const result = await api.post('/api/users').send(newUser).expect(400)
    assert.match(result.body.error, /at least 3 characters/)
  })
})

after(async () => {
  await mongoose.connection.close()
})
