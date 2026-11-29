import React from 'react'

interface HeadingProps {
    text: string
}
export default function Heading({text}
    : HeadingProps) {
  return <div className='flex items-center text-[24px] font-serif font-normal border-b border-b-border py-0 px-6 sticky top-0 z-10 backdrop-blur-[10px] h-16'>
    {text}
  </div>
}
