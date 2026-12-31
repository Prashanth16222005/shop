import Counter from './Counter.jsx'
import { chatGPTSignInPath } from './chatgpt-auth'

export default function Page() {
  return <Counter signInPath={chatGPTSignInPath('/')} />
}
