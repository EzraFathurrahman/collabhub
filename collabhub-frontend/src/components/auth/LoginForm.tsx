import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import authApi from '../../api/auth'
import { useAuth } from '../../hooks/useAuth'
import { LoginRequest } from '../../types/auth'
import Button from '../common/Button'
import Input from '../common/Input'

export default function LoginForm() {
    const { login } = useAuth()
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginRequest>()

    const onSubmit = async (data: LoginRequest) => {
        try {
            const response = await authApi.login(data)
            login(response.token, response.user)
            toast.success('Welcome back!')
            navigate('/')
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: { message?: string } } } }
            toast.error(err.response?.data?.error?.message || 'Invalid credentials')
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
                type="email"
                label="Email"
                placeholder="you@company.com"
                error={errors.email?.message}
                {...register('email', {
                    required: 'Email is required',
                    pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address',
                    },
                })}
            />

            <Input
                type="password"
                label="Password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password', {
                    required: 'Password is required',
                })}
            />

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
                Sign In
            </Button>

            <p className="text-center text-sm text-dark-500">
                Don't have an account?{' '}
                <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium">
                    Sign up
                </Link>
            </p>
        </form>
    )
}
