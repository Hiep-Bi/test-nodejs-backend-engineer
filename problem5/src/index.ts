import express from 'express';
import cors from 'cors';
import resourceRoutes from './routes/resourceRoutes';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api/resources', resourceRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'CRUD Server API' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

