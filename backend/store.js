const { JsonManager } = require('./jsonManager')

const db = new JsonManager('./db.json')
const cardList = new JsonManager('./cardList.json')



module.exports = { db, cardList }