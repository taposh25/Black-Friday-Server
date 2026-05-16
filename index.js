const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const express = require('express')
const cors = require('cors')
require('dotenv').config()
const app = express()
const port = process.env.PORT || 5000


// middlewear
app.use(express.json());
app.use(cors());


const uri = `mongodb+srv://${process.env.DB_user}:${process.env.DB_pass}@cluster0.aa4hy5v.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const db  = client.db('black_friday_db');
    const productsCollection = db.collection("products");
    const usersCollection  = db.collection("users");


    //users api
    app.get('/users', async(req, res)=>{
        const cursor = usersCollection.find();
        const result =  await cursor.toArray();
        res.send(result);
    })


    // Users Related APIs
          app.get("/users", async(req, res)=>{
            const cursor  = usersCollection.find();
            const result = await cursor.toArray();
            res.send(result);
          })

         app.patch("/users/:id/role", async(req, res)=>{
          const id = req.params.id;
          const roleInfo = req.body;
          const query = {_id: new ObjectId(id) };
          const updatedDoc = {
                $set: {
                  role: roleInfo.role
                }
          }
          const result = await usersCollection.updateOne(query, updatedDoc);
          res.send(result);


         })

          app.post('/users', async (req, res) => {
          const user = req.body;
          const email = user.email;

          //  check user exists
          const userExists = await usersCollection.findOne({ email });

          if (userExists) {
            return res.send({ message: 'user exists' });
          }

          //  insert only if not exists
          user.role = 'user';
          user.createdAt = new Date();

          const result = await usersCollection.insertOne(user);
          res.send(result);
        });

        // Get Users Role 

          app.get('/users/:email/role', async (req, res) => {
            const email = req.params.email;
            const query = { email }
            const user = await usersCollection.findOne(query);
            res.send({ role: user?.role || 'user' })
        })



    //products api
    app.get('/products', async(req, res)=>{
        const cursor = productsCollection.find();
        const result =  await cursor.toArray();
        res.send(result);
    })


    //products id api
    
    
app.get('/products/:id', async (req, res) => {
    try {
        const id = req.params.id;
       
        const query = { _id: new ObjectId(id) };
        const result = await productsCollection.findOne(query);
        
        if (result) {
            res.send(result);
        } else {
            res.status(404).send({ message: "Product not found" });
        }
    } catch (error) {
        res.status(500).send({ message: "Invalid Product ID or Server Error" });
    }
});




      app.post("/products", async (req, res) => {
        try {
            const product = req.body;
            const result = await productsCollection.insertOne(product);
            res.send(result);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
        });




    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Comming soon Balck Friday')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
