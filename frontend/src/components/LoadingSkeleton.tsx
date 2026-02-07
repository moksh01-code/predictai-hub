'use client';

export function CardSkeleton() {
  return (
    <div className="bg-dark-card rounded-2xl border border-dark-lighter p-8 animate-pulse">
      <div className="h-4 w-24 bg-dark-lighter rounded mb-4" />
      <div className="h-8 w-32 bg-dark-lighter rounded" />
    </div>
  );
}

export function AgentRowSkeleton() {
  return (
    <div className="bg-dark-card rounded-2xl border border-dark-lighter p-8 flex justify-between items-center animate-pulse">
      <div className="flex items-center gap-6">
        <div className="h-8 w-24 bg-dark-lighter rounded-full" />
        <div>
          <div className="h-5 w-40 bg-dark-lighter rounded mb-2" />
          <div className="h-4 w-24 bg-dark-lighter rounded" />
        </div>
      </div>
      <div className="flex gap-10">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="text-center">
            <div className="h-6 w-16 bg-dark-lighter rounded mb-1" />
            <div className="h-3 w-12 bg-dark-lighter rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AgentCardSkeleton() {
  return (
    <div className="bg-dark-card rounded-2xl border border-dark-lighter overflow-hidden animate-pulse">
      <div className="p-10 bg-gradient-to-br from-dark-lighter to-dark border-b border-dark-lighter">
        <div className="w-14 h-14 bg-dark-lighter rounded-xl mb-5" />
        <div className="h-4 w-20 bg-dark-lighter rounded mb-4" />
        <div className="h-6 w-48 bg-dark-lighter rounded mb-2" />
        <div className="h-4 w-full bg-dark-lighter rounded" />
      </div>
      <div className="grid grid-cols-3 gap-4 p-7 bg-dark">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="text-center p-4 bg-dark-card rounded-lg">
            <div className="h-6 w-16 bg-dark-lighter rounded mx-auto mb-1" />
            <div className="h-3 w-12 bg-dark-lighter rounded mx-auto" />
          </div>
        ))}
      </div>
      <div className="p-7 border-t border-dark-lighter">
        <div className="h-4 w-24 bg-dark-lighter rounded mb-4" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-4 w-full bg-dark-lighter rounded mb-2" />
        ))}
      </div>
    </div>
  );
}
