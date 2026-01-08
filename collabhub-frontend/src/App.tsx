import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/common/Navbar'
import { useAuth } from './hooks/useAuth'
import CreatePostPage from './pages/CreatePostPage'
import DummyProjectsPage from './pages/DummyProjectsPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MyPostsPage from './pages/MyPostsPage'
import PostDetailPage from './pages/PostDetailPage'
import RegisterPage from './pages/RegisterPage'


function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth()

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    return <>{children}</>
}

function App() {
    return (
        <div className="min-h-screen bg-dark-950">
            {/* Background gradient */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
            </div>

            <Navbar />

            <main className="container mx-auto px-4 py-8">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/showcase" element={<DummyProjectsPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/posts/:id" element={<PostDetailPage />} />
                    <Route
                        path="/create"
                        element={
                            <ProtectedRoute>
                                <CreatePostPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/my-posts"
                        element={
                            <ProtectedRoute>
                                <MyPostsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
        </div>
    )
}

export default App
