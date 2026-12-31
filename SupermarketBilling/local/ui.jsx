import {createRoot} from 'react-dom/client'
import Counter from '../source/app/Counter.jsx'
createRoot(document.getElementById('root')).render(<Counter signInPath="/"/>)
