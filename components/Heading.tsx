import React from 'react'

interface HeadingProps {
    text: string
}
export default function Heading({text}
    : HeadingProps) {
  return <div className='text-[24px] font-serif font-normal border-b border-b-border'>
    {text}
  </div>
}
