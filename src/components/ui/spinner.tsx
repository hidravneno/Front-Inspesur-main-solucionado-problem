import { motion } from 'framer-motion'

export const Spinner = ({ className }: { className?: string }) => {
  return (
    <div className={`flex items-center justify-center h-80 ${className}`}>
      <div className="flex items-center justify-center space-x-2">
        {[...Array(3)].map((_, index) => (
          <motion.span
            key={index}
            className="size-3.5 rounded-full bg-current"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              delay: index * 0.2,
              duration: 1.2,
              repeat: Infinity,
            }}
          ></motion.span>
        ))}
      </div>
    </div>
  )
}
