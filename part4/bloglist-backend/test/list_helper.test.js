const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

const blogs = [
  { _id: '1', title: 'React patterns', author: 'Michael Chan', url: 'x', likes: 7 },
  { _id: '2', title: 'Go To Statement Considered Harmful', author: 'Edsger W. Dijkstra', url: 'x', likes: 5 },
  { _id: '3', title: 'Canonical string reduction', author: 'Edsger W. Dijkstra', url: 'x', likes: 12 },
  { _id: '4', title: 'First class tests', author: 'Robert C. Martin', url: 'x', likes: 10 },
  { _id: '5', title: 'TDD harms architecture', author: 'Robert C. Martin', url: 'x', likes: 0 },
  { _id: '6', title: 'Type wars', author: 'Robert C. Martin', url: 'x', likes: 2 }
]

test('dummy returns one', () => {
  assert.strictEqual(listHelper.dummy([]), 1)
})

describe('total likes', () => {
  test('of empty list is zero', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })
  test('when list has only one blog, equals the likes of that', () => {
    assert.strictEqual(listHelper.totalLikes([blogs[0]]), 7)
  })
  test('of a bigger list is calculated right', () => {
    assert.strictEqual(listHelper.totalLikes(blogs), 36)
  })
})

describe('favorite blog', () => {
  test('returns the blog with most likes', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog(blogs), blogs[2])
  })
})

describe('most blogs', () => {
  test('returns the author with most blog entries', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(blogs), { author: 'Robert C. Martin', blogs: 3 })
  })
})

describe('most likes', () => {
  test('returns the author with the largest total likes', () => {
    assert.deepStrictEqual(listHelper.mostLikes(blogs), { author: 'Edsger W. Dijkstra', likes: 17 })
  })
})
