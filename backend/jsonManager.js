const { readFileSync, writeFileSync } = require("fs")
const path = require('path')


class JsonManager {
    constructor(dbPath = './db.json') {
        this.dbPath = path.join(__dirname, dbPath)
        this._cache = null
    }

    _load() {
        if (this._cache !== null) return this._cache
        try {
            const data = readFileSync(this.dbPath, 'utf-8')
            console.log(`Data loaded from ${this.dbPath}`)
            this._cache = JSON.parse(data)
            return this._cache
        } catch (error) {
            console.error(`There was an error loading data from ${this.dbPath}`, error)
            return null
        }
    }

    _dump(data) {
        try {
            writeFileSync(this.dbPath, JSON.stringify(data, null, 2), 'utf-8')
            this._cache = data
            console.log(`Data saved to ${this.dbPath}`)
        } catch (error) {
            console.error(`There was an error saving data into ${this.dbPath}`, error)
        }
    }

    insertTradeData(data) {
        const obj = this._load()

        if (!obj) {
            console.log("Data was not properly loaded")
            return
        }

        if (!(data["memberId"] in obj)) {
            obj[data["memberId"]] = { memberName: data["memberName"], dateCreated: data["dateCreated"], cardList: {} }
        }

        obj[data["memberId"]]["cardList"][data["cardName"]] = data["quantity"]

        this._dump(obj)
    }


    insertBaseJson(data) {
        try {
            this._dump(data)
        } catch (error) {
            console.error(`There was an error updating json file in ${this.dbPath} :(`, error)
            throw error
        }
    }

    getActiveTrades() {
        return this._load()
    }


    getCardList() {
        return this._load()
    }

}

module.exports = { JsonManager }
