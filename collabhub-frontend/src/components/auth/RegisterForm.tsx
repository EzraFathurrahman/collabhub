import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import authApi from '../../api/auth'
import { useAuth } from '../../hooks/useAuth'
import { RegisterRequest } from '../../types/auth'
import Button from '../common/Button'
import Input from '../common/Input'

interface FormData extends RegisterRequest {
    confirmPassword: string
}

export default function RegisterForm() {
    const { login } = useAuth()
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<FormData>()

    const password = watch('password')

    const onSubmit = async (data: FormData) => {
        try {
            const { confirmPassword, ...registerData } = data
            const response = await authApi.register(registerData)
            login(response.token, response.user)
            toast.success('Account created successfully!')
            navigate('/')
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: { message?: string } } } }
            toast.error(err.response?.data?.error?.message || 'Registration failed')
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
                label="Display Name (optional)"
                placeholder="John Doe"
                error={errors.display_name?.message}
                {...register('display_name', {
                    maxLength: { value: 100, message: 'Display name is too long' },
                })}
            />

            <Input
                type="password"
                label="Password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'Password must be at least 8 characters' },
                })}
            />

            <Input
                type="password"
                label="Confirm Password"
                placeholder="••••••••"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (value) => value === password || 'Passwords do not match',
                })}
            />

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
                Create Account
            </Button>

            <p className="text-center text-sm text-dark-500">
                Already have an account?{' '}
                <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">
                    Sign in
                </Link>
            </p>
        </form>
    )
}
