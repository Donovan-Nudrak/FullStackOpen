const { test, describe, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

const initialBlogs = [
  { title: 'React patterns', author: 'Michael Chan', url: 'https://reactpatterns.com/', likes: 7 },
  { title: 'Go To Statement Considered Harmful', author: 'Edsger W. Dijkstra', url: 'https://x.com', likes: 5 }
]

let token

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('sekret', 10)
  const user = new User({ username: 'root', passwordHash })
  const savedUser = await user.save()

  token = jwt.sign({ username: user.username, id: savedUser.id }, process.env.SECRET, { expiresIn: 60 * 60 })

  const blogObjects = initialBlogs.map((blog) => new Blog({ ...blog, user: savedUser.id }))
  await Promise.all(blogObjects.map((blog) => blog.save()))
})

describe('when there are initially some blogs saved', () => {
  test('blogs are returned as json', async () => {
    await api.get('/api/blogs').expect(200).expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, initialBlogs.length)
  })

  test('unique identifier property is named id', async () => {
    const response = await api.get('/api/blogs')
    response.body.forEach((blog) => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    })
  })
})

describe('addition of a new blog', () => {
  test('succeeds with valid data and token', async () => {
    const newBlog = { title: 'TDD', author: 'Kent Beck', url: 'https://x.com/tdd', likes: 3 }

    await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(newBlog).expect(201)

    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, initialBlogs.length + 1)
  })

  test('fails with 401 if token not provided', async () => {
    const newBlog = { title: 'TDD', author: 'Kent Beck', url: 'https://x.com/tdd', likes: 3 }
    await api.post('/api/blogs').send(newBlog).expect(401)

    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, initialBlogs.length)
  })

  test('likes defaults to 0 if missing', async () => {
    const newBlog = { title: 'No likes', author: 'Nobody', url: 'https://x.com/nolikes' }
    const response = await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(newBlog).expect(201)
    assert.strictEqual(response.body.likes, 0)
  })

  test('fails with 400 if title is missing', async () => {
    const newBlog = { author: 'Nobody', url: 'https://x.com/notitle' }
    await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(newBlog).expect(400)
  })

  test('fails with 400 if url is missing', async () => {
    const newBlog = { title: 'No url', author: 'Nobody' }
    await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(newBlog).expect(400)
  })
})

describe('deletion of a blog', () => {
  test('succeeds with 204 if id valid and token matches creator', async () => {
    const blogsAtStart = await api.get('/api/blogs')
    const blogToDelete = blogsAtStart.body[0]

    await api.delete(`/api/blogs/${blogToDelete.id}`).set('Authorization', `Bearer ${token}`).expect(204)

    const blogsAtEnd = await api.get('/api/blogs')
    assert.strictEqual(blogsAtEnd.body.length, initialBlogs.length - 1)
  })

  test('fails with 401 if no token provided', async () => {
    const blogsAtStart = await api.get('/api/blogs')
    const blogToDelete = blogsAtStart.body[0]
    await api.delete(`/api/blogs/${blogToDelete.id}`).expect(401)
  })
})

describe('updating a blog', () => {
  test('succeeds in updating likes', async () => {
    const blogsAtStart = await api.get('/api/blogs')
    const blogToUpdate = blogsAtStart.body[0]

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ ...blogToUpdate, likes: 100 })
      .expect(200)

    assert.strictEqual(response.body.likes, 100)
  })
})

after(async () => {
  await mongoose.connection.close()
})
