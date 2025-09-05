document.addEventListener('DOMContentLoaded', function() {
    // Get all mentor elements
    const mentor1 = document.getElementById('mentor1');
    const mentor2 = document.getElementById('mentor2');
    const mentor3 = document.getElementById('mentor3');
    
    // Get all text elements
    const mentor1text = document.getElementById('mentor1text');
    const mentor2text = document.getElementById('mentor2text');
    const mentor3text = document.getElementById('mentor3text');
    
    // Add hover event listeners to mentor1
    if (mentor1 && mentor1text) {
        mentor1.addEventListener('mouseenter', function() {
            mentor1.style.backgroundColor = 'var(--green-500)';
            mentor1text.style.backgroundColor = 'var(--green-500)';
        });
        
        mentor1.addEventListener('mouseleave', function() {
            mentor1.style.backgroundColor = 'var(--green-300)';;
            mentor1text.style.backgroundColor = '';
        });
    }
    
    // Add hover event listeners to mentor2
    if (mentor2 && mentor2text) {
        mentor2.addEventListener('mouseenter', function() {
            mentor2.style.backgroundColor = 'var(--green-500)';
            mentor2text.style.backgroundColor = 'var(--green-500)';
        });
        
        mentor2.addEventListener('mouseleave', function() {
            mentor2.style.backgroundColor = 'var(--green-300)';
            mentor2text.style.backgroundColor = '';
        });
    }
    
    // Add hover event listeners to mentor3
    if (mentor3 && mentor3text) {
        mentor3.addEventListener('mouseenter', function() {
            mentor3.style.backgroundColor = 'var(--green-500)';
            mentor3text.style.backgroundColor = 'var(--green-500)';
        });
        
        mentor3.addEventListener('mouseleave', function() {
            mentor3.style.backgroundColor = 'var(--green-300)';
            mentor3text.style.backgroundColor = '';
        });
    }
}); 