import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db.js'

const router = express.Router()


// Register a new user enpoint auth/register
router.post('/register', (req, res) => {
    const { username, password } = req.body
    const hashedPassword = bcrypt.hashSync(password, 8)

    // Save the new user and hashed password to the db
    try {
        const insertUser = db.prepare(`INSERT INTO users (username, password) VALUES (?, ?)`)
        const result = insertUser.run(username, hashedPassword)

        // Add there first todo for them
        const defaultTodo = `Hello :)) Add your first todo!`
        const insertTodo = db.prepare(`INSERT INTO todos (user_id, task) VALUES (?, ?)`)
        insertTodo.run(result.lastInsertRowid, defaultTodo)

        // Create a token
        const token = jwt.sign({id: result.lastInsertRowid}, process.env.JWT_SECRET, { expiresIn: '24h' })
        res.json({ token })

    } catch (err) {
        console.log(err.message)
        res.sendStatus(503)  // 500-599 => Fail
    }

})

router.post('/login', (req, res) => {
    const { username, password }= req.body

    try {
        const getUser = db.prepare('SELECT * FROM users WHERE username = ?') // Select all column of the row was founded
        const user = getUser.get(username) // Get 1 object user

        // None user associated with that username
        if (!user) {return  res.status(404).send({ message: "User not found"})}

        const passwordIsValid = bcrypt.compareSync(password, user.password)

        // Password does not match
        if(!passwordIsValid) {return res.status(401).send({message: "Invalid Password"})}
        console.log(user)

        const token = jwt.sign({id:user.id}, process.env.JWT_SECRET, { expiresIn: '24h'})
        res.json({token})

    } catch (err) {
        console.log(err.message)
        res.sendStatus(503)
    }
})


export default router