import React, { useState, useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { fetchNews } from '../../api';
import toast from 'react-hot-toast';
import { RefreshCw, Search, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export const NewsModule = () => {
  const { newsArticles, setNewsArticles } = useStore();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('space');
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'source'

  const categories = ['space', 'technology', 'science'];

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const articles = await fetchNews(category);
      setNewsArticles(articles);
      toast.success('News updated successfully!');
    } catch (error) {
      toast.error('Failed to fetch news');
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedNews = useMemo(() => {
    let filtered = newsArticles.filter(
      (article) =>
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (article.description && article.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (sortBy === 'date') {
      filtered.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    } else if (sortBy === 'source') {
      filtered.sort((a, b) => (a.source.name || '').localeCompare(b.source.name || ''));
    }

    // Return max 10 articles
    return filtered.slice(0, 10);
  }, [newsArticles, searchQuery, sortBy]);

  return (
    <div className="mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold">Latest News</h2>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search news..."
              className="pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <select
            className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>

          <select
            className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              // In a real app we might fetch immediately or let user click refresh
            }}
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
            ))}
          </select>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading && filteredAndSortedNews.length === 0 ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 animate-pulse h-80"></div>
          ))
        ) : filteredAndSortedNews.length > 0 ? (
          filteredAndSortedNews.map((article, index) => (
            <div key={index} className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col transition-transform hover:-translate-y-1 hover:shadow-md">
              {article.urlToImage && (
                <div className="h-48 overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img src={article.urlToImage} alt={article.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4 flex flex-col flex-grow">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                    {article.source.name}
                  </span>
                  <span>{format(new Date(article.publishedAt), 'MMM d, yyyy')}</span>
                </div>
                <h3 className="font-bold text-lg mb-2 line-clamp-2" title={article.title}>{article.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-4 flex-grow">
                  {article.description || 'No description available.'}
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                    {article.author ? `By ${article.author}` : ''}
                  </span>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                  >
                    Read More <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-slate-500">
            No news articles found. Try adjusting your search or refresh.
          </div>
        )}
      </div>
    </div>
  );
};
