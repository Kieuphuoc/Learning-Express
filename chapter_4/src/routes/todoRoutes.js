import express from 'express'
import prisma from '../prismaClient.js'

const router = express.Router()

// Get all todos for logged-in user
router.get('/', async(req, res) => {
    const todos = await prisma.todo.findMany({
        where:{
            userId: req.userId
        }
    })
    res.json(todos)    
})

// Create a new todos
router.post('/', async(req, res) => {
    const { task } = req.body
    const todo = await prisma.todo.create({
        data: {
            task,
            userId: req.userId
        }
    })

    res.json({id: result.lastInsertRowid, task, completed: 0 })
})
// Update a todo
router.put('/:id', async(req, res) => {
    const { completed } = req.body
    const { id } = req.params
    
    const updatedTodo= await prisma.todo.update({
        where: {
            id: parseInt(id),
            userId: req.userId
        },
        data: {
            completed: !!completed // Ensure that the value saved in database is Boolean! Only has true or false
        }

    })
    res.json({updatedTodo})
})

// Delete a todo
router.delete('/:id', async(req, res) => {
    const { id } = req.params
    const userId = req.userId // UserId from req of authMiddleware
    
    await prisma.todo.delete({
        where:{
            id: parseInt(id),
            userId
        }
    })
    res.json({message: "Todo deleted!!!"})

})

export default router